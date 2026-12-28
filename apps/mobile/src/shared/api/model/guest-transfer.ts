import { useSyncExternalStore } from 'react';

import { subscribeSession } from '@sportbot/api/client';

import { storage, storageJson } from '@/shared/lib/storage';

import { hasGuestData } from './guest';

/**
 * Отметка незаконченного переноса переживает закрытие приложения и привязана к аккаунту:
 * reset — запрос на стирание аккаунта отправлен, а ответа нет;
 * move — гостевая база копируется в базу аккаунта: легла ли копия, ещё не доказано;
 * merge — записи телефона добавляются к аккаунту на сервере: повторять безопасно;
 * cleanup — копия легла, осталось убрать гостевое. Назад к копированию отсюда нельзя.
 * Пока стоит reset или move, базу этого аккаунта не открываем и не синкаем
 */
export type TransferMark = {
  userId: number;
  step: 'reset' | 'move' | 'merge' | 'cleanup';
  /** Имя аккаунта вместо гостевого — повтор копирования идёт и без сети */
  name: string;
};

/** Решение этого запуска: показать выбор, не трогать (сбой), объединить или заменить данные аккаунта */
export type TransferRequest = { type: 'choose' } | { type: 'skip' } | { type: 'replace'; name: string } | { type: 'merge'; name: string };

/** gate — приложение ждёт, пока перенос не кончится; choose — нужен выбор человека */
export type TransferPhase = 'none' | 'gate' | 'choose';

const MARK_KEY = 'guest:transfer';
/** Кто нажал «Решу позже» — id аккаунтов */
const LATER_KEY = 'guest:later';

const requests = new Map<number, TransferRequest>();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  const unsubscribeSession = subscribeSession(listener);
  return () => {
    listeners.delete(listener);
    unsubscribeSession();
  };
};

// Вышли из аккаунта — следующий вход спросит заново
subscribeSession((reason) => {
  if (reason !== 'logout') return;
  requests.clear();
  storage.remove(LATER_KEY);
});

export const readTransferMark = (): TransferMark | undefined => storageJson.get<TransferMark>(MARK_KEY);

export const writeTransferMark = (mark: TransferMark): void => {
  storageJson.set(MARK_KEY, mark);
  emit();
};

export const clearTransferMark = (): void => {
  storage.remove(MARK_KEY);
  emit();
};

const postponed = () => storageJson.get<number[]>(LATER_KEY) ?? [];

export const getTransferRequest = (userId: number): TransferRequest | undefined => requests.get(userId);

export const setTransferRequest = (userId: number, request: TransferRequest): void => {
  // Выбрал заново с карточки — прежнее «позже» больше не в силе
  if (request.type === 'replace' || request.type === 'merge') storageJson.set(LATER_KEY, postponed().filter((id) => id !== userId));
  requests.set(userId, request);
  emit();
};

/** «Решу позже»: до выхода из аккаунта на запуске ни ожидания, ни запроса — только карточка в «Я» */
export const postponeTransfer = (userId: number): void => {
  storageJson.set(LATER_KEY, [...new Set([...postponed(), userId])]);
  requests.delete(userId);
  emit();
};

/** Забыть решение, когда переносить больше нечего: заодно будит подписчиков */
export const dropTransferRequest = (userId: number): void => {
  requests.delete(userId);
  emit();
};

// Перенос начат для другого аккаунта (сервер уже мог стереть его ради этих записей) —
// в этот аккаунт их не переносим и не предлагаем
const takenByOther = (userId: number): boolean => {
  const mark = readTransferMark();
  return !!mark && mark.step !== 'cleanup' && mark.userId !== userId;
};

const phaseOf = (userId: number, authenticated: boolean): TransferPhase => {
  const mark = readTransferMark();
  // Начатое держит приложение и без сети, и с протухшим токеном
  if (mark && (mark.step === 'cleanup' || mark.userId === userId)) return 'gate';
  if (!authenticated || !hasGuestData() || takenByOther(userId)) return 'none';
  const request = requests.get(userId);
  if (request?.type === 'replace' || request?.type === 'merge') return 'gate';
  if (request?.type === 'skip' || postponed().includes(userId)) return 'none';
  return request?.type === 'choose' ? 'choose' : 'gate';
};

/** userId = undefined — гость или аккаунт ещё неизвестен: переносить некуда */
export const useTransferPhase = (userId: number | undefined, authenticated: boolean): TransferPhase =>
  useSyncExternalStore(subscribe, () => (userId === undefined ? 'none' : phaseOf(userId, authenticated)));

/** Остались записи телефона, которые можно перенести в этот аккаунт */
export const useHasGuestRecords = (userId: number | undefined): boolean =>
  useSyncExternalStore(subscribe, () => hasGuestData() && userId !== undefined && !takenByOther(userId));
