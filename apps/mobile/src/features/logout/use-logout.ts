import { useRef, useState } from 'react';

import { logout } from '@sportbot/api/entities/session';

import { isSessionExpired, useSessionExpired } from '@/shared/api';
import { useLocalDb } from '@/shared/db';
import { useWorkoutSync } from '@/shared/local/entities/workout';
import { runSync } from '@/shared/sync';
import { pendingCount } from '@/shared/sync/outbox';
import { toast } from '@/shared/ui/kit/toast';

/** Выход с неотправленными правками: сначала спросить, по желанию — отправить */
export const useLogout = () => {
  const db = useLocalDb();
  const { pending } = useWorkoutSync();
  const [asking, setAsking] = useState(false);
  const [sending, setSending] = useState(false);
  const expired = useSessionExpired();
  // Номер попытки: закрыли диалог, пока отправлялось, — выхода уже не ждут
  const attempt = useRef(0);

  const changeAsking = (open: boolean) => {
    if (!open) {
      attempt.current += 1;
      setSending(false);
    }
    setAsking(open);
  };

  const sendAndLogout = async () => {
    if (!db) return;
    const current = ++attempt.current;
    setSending(true);
    // runSync не падает: удалось ли, видно по очереди
    await runSync(db);
    if (current !== attempt.current) return;
    setSending(false);
    if (pendingCount(db)) {
      // Сессия кончилась по дороге — сеть ни при чём, это объяснит сам диалог
      if (!isSessionExpired()) toast.error('Отправилось не всё: проверь сеть и заверши тренировку или выйди сейчас');
      return;
    }
    changeAsking(false);
    logout();
  };

  return {
    pending,
    asking,
    setAsking: changeAsking,
    sending,
    expired,
    request: () => (pending > 0 ? setAsking(true) : logout()),
    sendAndLogout: () => void sendAndLogout(),
    logoutNow: () => {
      changeAsking(false);
      logout();
    },
  };
};
