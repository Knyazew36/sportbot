import { useSyncExternalStore } from 'react';

import { getAccessToken, subscribeSession } from '@sportbot/api/client';

import { storage } from '@/shared/lib/storage';

import { getSessionUserId } from './session-user';

// Два разных признака. MODE — приложением сейчас пользуются без аккаунта, снимается при входе.
// DATA — на телефоне лежит гостевая база (sportbot-guest.db): переживает вход и выход.
// По DATA перенос гостевой базы в аккаунт узнает, что есть что переносить, и после него зовёт forgetGuest
const MODE_KEY = 'guest:mode';
const DATA_KEY = 'guest:data';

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

/** Токен или известный аккаунт (в том числе с протухшим токеном) сильнее гостевого режима */
export const isGuest = (): boolean =>
  storage.getString(MODE_KEY) === '1' && !getAccessToken() && !getSessionUserId();

export const useIsGuest = (): boolean => useSyncExternalStore(subscribe, isGuest);

/** Есть гостевые данные, не перенесённые в аккаунт */
export const hasGuestData = (): boolean => storage.getString(DATA_KEY) === '1';

/** «Начать»: гостевая база прежняя, если уже была */
export const enterGuest = (): void => {
  storage.set(MODE_KEY, '1');
  storage.set(DATA_KEY, '1');
  emit();
};

/** Вошли в аккаунт: режим кончился, база и признак данных остаются. true — режим был */
export const leaveGuest = (): boolean => {
  if (storage.getString(MODE_KEY) !== '1') return false;
  storage.remove(MODE_KEY);
  emit();
  return true;
};

/** Гостевых данных больше нет: стёрты или перенесены в аккаунт. Саму базу удаляет deleteGuestDb */
export const forgetGuest = (): void => {
  storage.remove(MODE_KEY);
  storage.remove(DATA_KEY);
  emit();
};
