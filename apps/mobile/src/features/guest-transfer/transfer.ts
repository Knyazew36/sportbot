import { fetchAccountSummary, mergeGuestRecords } from '@sportbot/api/entities/guest-transfer';

import { forgetGuest, getApiErrorStatus } from '@/shared/api';
import { addKeptCopy, markKeptCopyRejected } from '@/shared/api/model/guest-copies';
import {
  clearTransferMark,
  dropTransferRequest,
  getTransferRequest,
  postponeTransfer,
  readTransferMark,
  setTransferRequest,
  writeTransferMark,
} from '@/shared/api/model/guest-transfer';
import { queryClient } from '@/shared/api/query-client';
import { markGuestDbForDeletion, purgeErasedGuestDb } from '@/shared/db/client';
import {
  hasAccountPending,
  isGuestCopied,
  keepGuestCopy,
  keepMergedGuestCopy,
  moveGuestDb,
  readGuestData,
  readGuestSnapshot,
  resyncAfterMerge,
} from '@/shared/db/guest-transfer';
import { copyWorkoutKeys, removeWorkoutKeys } from '@/shared/lib/workout-keys';
import { LOCAL_ROOT } from '@/shared/local/local-query';
import { whenSyncIdle } from '@/shared/sync/engine';
import { toast } from '@/shared/ui/kit/toast';

import { chunkGuestData } from './chunks';
import {
  CHECK_FAILED,
  MERGED,
  MERGED_PARTLY,
  MOVE_FAILED,
  MOVED,
  type Problem,
  SUMMARY_TIMEOUT_MS,
} from './constants';
import { uploadGuestOwn } from './upload-own';

/** Убрать гостевое: порядок тот же, что у стирания, — закрой приложение в любой момент, старая база не откроется */
export const dropGuestData = (userId: number) => {
  markGuestDbForDeletion();
  forgetGuest();
  purgeErasedGuestDb();
  removeWorkoutKeys('guest');
  clearTransferMark();
  // Ключи локальных запросов не различают базы
  queryClient.removeQueries({ queryKey: [LOCAL_ROOT] });
  dropTransferRequest(userId);
};

const finishMove = (userId: number): null => {
  dropGuestData(userId);
  toast.success(MOVED);
  return null;
};

/** null — приложение можно открывать; 'move' — легла ли копия, неизвестно */
const move = async (userId: number, name: string): Promise<Problem | null> => {
  await whenSyncIdle();
  writeTransferMark({ userId, step: 'move', name });
  try {
    await uploadGuestOwn();
    const id = await moveGuestDb(userId, name);
    keepGuestCopy(id);
    addKeptCopy(id, userId);
  } catch (error) {
    if (__DEV__) console.warn(`[transfer] перенос не удался, userId=${userId}`, error);
    // Отметку снимаем, только если в базе аккаунта точно нет ни этой, ни прежней попытки
    const absent = await isGuestCopied(userId).then(
      (copied) => !copied,
      () => false,
    );
    if (!absent) return 'move';
    clearTransferMark();
    setTransferRequest(userId, { type: 'skip' });
    toast.error(MOVE_FAILED);
    return null;
  }
  // Без таймеров тренировка всё равно на месте
  try {
    copyWorkoutKeys('guest', userId);
  } catch (error) {
    if (__DEV__) console.warn('[transfer] таймеры не переехали', error);
  }
  writeTransferMark({ userId, step: 'cleanup', name });
  return finishMove(userId);
};

/**
 * Записи телефона добавляются к аккаунту на сервере: очередь базы аккаунта не трогаем.
 * 'merge' — не получилось или ответ потерялся; повтор шлёт всё заново, сервер пропускает принятое
 */
const merge = async (userId: number, name: string): Promise<Problem | null> => {
  await whenSyncIdle();
  writeTransferMark({ userId, step: 'merge', name });
  let skipped = 0;
  try {
    await uploadGuestOwn();
    for (const chunk of chunkGuestData(await readGuestSnapshot()))
      skipped += (await mergeGuestRecords(chunk)).skipped;
    await resyncAfterMerge(userId, skipped);
    const id = await keepMergedGuestCopy();
    addKeptCopy(id, userId, false);
    // Не всё перенесено — копию оставляем, пока её не уберёт человек
    if (skipped) markKeptCopyRejected(id);
  } catch (error) {
    if (__DEV__) console.warn(`[transfer] слияние не удалось, userId=${userId}`, error);
    return 'merge';
  }
  writeTransferMark({ userId, step: 'cleanup', name });
  dropGuestData(userId);
  if (skipped) toast.error(MERGED_PARTLY);
  else toast.success(MERGED);
  return null;
};

/** 'reset' — сервер не ответил: стёрт ли аккаунт, неизвестно. Повтор безопасен — стирать дважды нечего */
const resetAndMove = async (userId: number, name: string, resetAccount: () => Promise<unknown>) => {
  // Экраны и синк базы аккаунта уже сняты: после стирания на сервер не уйдёт её старая очередь
  await whenSyncIdle();
  writeTransferMark({ userId, step: 'reset', name });
  try {
    await resetAccount();
  } catch (error) {
    // Текст ошибки показывает общий тост мутации
    const status = getApiErrorStatus(error);
    if (status === undefined || status >= 500) return 'reset' as const;
    // Отказ: сервер ничего не стёр, и на телефоне ничего не трогаем
    clearTransferMark();
    setTransferRequest(userId, { type: 'skip' });
    return null;
  }
  return move(userId, name);
};

/** «Отменить» после оставшегося без ответа стирания или слияния: записи телефона ждут в «Я» */
export const cancelTransfer = (userId: number) => {
  postponeTransfer(userId);
  clearTransferMark();
};

const withTimeout = <T>(promise: Promise<T>): Promise<T> =>
  Promise.race([
    promise,
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), SUMMARY_TIMEOUT_MS)),
  ]);

const decide = async (userId: number): Promise<Problem | null> => {
  try {
    const guest = await readGuestData();
    // Гостем ничего не сделано — переносить нечего
    if (!guest.ops && !guest.records) {
      dropGuestData(userId);
      return null;
    }
    const account = await withTimeout(fetchAccountSummary());
    if (account.empty && !(await hasAccountPending(userId))) return await move(userId, account.name);
    // Только настройки против настоящих данных — выбирать не из чего
    if (!guest.records) dropGuestData(userId);
    else setTransferRequest(userId, { type: 'choose' });
  } catch (error) {
    if (__DEV__) console.warn(`[transfer] не решили, что делать, userId=${userId}`, error);
    setTransferRequest(userId, { type: 'skip' });
    toast.error(CHECK_FAILED);
  }
  return null;
};

const run = async (userId: number, resetAccount: () => Promise<unknown>, retry: boolean) => {
  const mark = readTransferMark();
  if (mark?.step === 'cleanup') return finishMove(userId);
  if (mark && mark.userId === userId) {
    if (mark.step === 'move') return move(userId, mark.name);
    if (mark.step === 'merge') return merge(userId, mark.name);
    // Стирать после перезапуска без нажатия не будем: с тех пор в аккаунте могло появиться новое
    return retry ? resetAndMove(userId, mark.name, resetAccount) : ('reset' as const);
  }
  const request = getTransferRequest(userId);
  if (request?.type === 'merge') return merge(userId, request.name);
  return request?.type === 'replace' ? resetAndMove(userId, request.name, resetAccount) : decide(userId);
};

let running: Promise<Problem | null> | null = null;

/** Один перенос за раз: повторный монтаж экрана не запускает второй */
export const runTransfer = (userId: number, resetAccount: () => Promise<unknown>, retry = false) => {
  running ??= run(userId, resetAccount, retry).finally(() => {
    running = null;
  });
  return running;
};
