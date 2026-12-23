import { useEffect, useState } from 'react';

import { type ConfirmEmailLinkValues, useConfirmEmailLink, useRequestEmailLink } from '@sportbot/api/entities/link';

import { CODE_TTL_MS, clearLinkDraft, type LinkDraft, readLinkDraft, RESEND_DELAY_MS, saveLinkDraft, secondsUntil } from '../lib/link-draft';

const EMPTY: LinkDraft = { step: 'email', email: '', resendAt: 0, expiresAt: 0 };

/** Привязка почты: адрес → код из письма; пауза перед следующим письмом на обоих шагах */
export const useMeEmailFlow = (onLinked: () => void) => {
  const request = useRequestEmailLink();
  const confirm = useConfirmEmailLink();
  const [draft, setDraft] = useState<LinkDraft>(() => readLinkDraft() ?? EMPTY);
  const [secondsLeft, setSecondsLeft] = useState(() => secondsUntil(draft.resendAt));

  // Считаем от момента во времени, а не вычитанием: в свёрнутом приложении интервал замирает
  useEffect(() => {
    if (!draft.resendAt) return;
    const timer = setInterval(() => setSecondsLeft(secondsUntil(draft.resendAt)), 1000);
    return () => clearInterval(timer);
  }, [draft.resendAt]);

  const update = (next: LinkDraft) => {
    saveLinkDraft(next);
    setDraft(next);
    setSecondsLeft(secondsUntil(next.resendAt));
  };

  const sendCode = async (address: string) => {
    if (secondsUntil(draft.resendAt)) return;
    const sent = await request.mutateAsync(address);
    const now = Date.now();
    update({ step: 'code', email: sent.email, resendAt: now + RESEND_DELAY_MS, expiresAt: now + CODE_TTL_MS });
  };

  return {
    step: draft.step,
    email: draft.email,
    secondsLeft,
    isSending: request.isPending,
    isConfirming: confirm.isPending,
    sendCode,
    // Ошибку показывает общий тост
    resend: () => void sendCode(draft.email).catch(() => undefined),
    changeEmail: () => update({ ...draft, step: 'email' }),
    confirmCode: async (values: ConfirmEmailLinkValues) => {
      await confirm.mutateAsync(values);
      clearLinkDraft();
      onLinked();
    },
  };
};
