import { useSyncExternalStore } from 'react';

import { storageJson } from '@/shared/lib/storage';

/**
 * Копии гостевой базы, оставленные после переноса (sportbot-kept-<id>.db). Живут, пока сервер
 * не принял перенесённую очередь; rejected — принял не всё, копию убирает только человек
 */
export type KeptCopy = { id: string; userId: number; rejected: boolean };

const KEY = 'guest:kept';

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const listKeptCopies = (): KeptCopy[] => storageJson.get<KeptCopy[]>(KEY) ?? [];

const save = (copies: KeptCopy[]) => {
  storageJson.set(KEY, copies);
  listeners.forEach((listener) => listener());
};

/**
 * Новый перенос в тот же аккаунт заменяет его базу вместе с прежней очередью: дошла ли она,
 * уже не узнать — такие копии не удаляем сами. Слияние базу аккаунта не заменяет (replacesDb = false)
 */
export const addKeptCopy = (id: string, userId: number, replacesDb = true): void =>
  save([
    ...listKeptCopies()
      .filter((copy) => copy.id !== id)
      .map((copy) => (replacesDb && copy.userId === userId ? { ...copy, rejected: true } : copy)),
    { id, userId, rejected: false },
  ]);

export const markKeptCopyRejected = (id: string): void =>
  save(listKeptCopies().map((copy) => (copy.id === id ? { ...copy, rejected: true } : copy)));

export const removeKeptCopy = (id: string): void => save(listKeptCopies().filter((copy) => copy.id !== id));

/** Копия с непринятыми записями этого аккаунта */
export const useRejectedCopy = (userId: number | undefined): string | undefined =>
  useSyncExternalStore(subscribe, () => listKeptCopies().find((copy) => copy.userId === userId && copy.rejected)?.id);
