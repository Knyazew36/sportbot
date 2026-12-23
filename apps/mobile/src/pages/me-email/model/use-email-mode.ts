import { useState } from 'react';

import type { LinkState, useLinkState } from '@sportbot/api/entities/link';

export type EmailMode =
  | { kind: 'link'; needsPassword: boolean }
  | { kind: 'unlink'; email: NonNullable<LinkState['email']> };

const toMode = (state: LinkState): EmailMode =>
  state.email?.verified
    ? { kind: 'unlink', email: state.email }
    : { kind: 'link', needsPassword: !state.email?.hasPassword };

/**
 * Что показывать на экране почты. Решаем один раз и по свежему ответу: сохранённый кеш может врать,
 * а после успеха состояние меняется, и экран прыгнул бы на другой раньше перехода назад
 */
export const useEmailMode = (query: ReturnType<typeof useLinkState>) => {
  const [mode, setMode] = useState<EmailMode | null>(null);
  if (!mode && query.isFetchedAfterMount && query.isSuccess) setMode(toMode(query.data));

  // Без сети запрос встаёт на паузу — это ошибка с «Повторить», а не вечная загрузка
  const failed = (query.isFetchedAfterMount && query.isError) || query.isPaused;

  return {
    mode,
    pending: { data: undefined, isPending: !failed, isError: failed, error: query.error, isRefetching: query.isRefetching, refetch: query.refetch },
  };
};
