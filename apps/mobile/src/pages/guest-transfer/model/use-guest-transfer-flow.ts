import { useEffect, useState } from 'react';
import { BackHandler } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';

import { useAccountSummary } from '@sportbot/api/entities/guest-transfer';

import { useKnownUserId, useTransferPhase } from '@/shared/api';
import { postponeTransfer, setTransferRequest } from '@/shared/api/model/guest-transfer';
import { ROUTES } from '@/shared/config/routes';
import { hasAccountPending, readGuestData } from '@/shared/db/guest-transfer';
import { toast } from '@/shared/ui/kit/toast';

import { dropGuestData } from '@/features/guest-transfer/transfer';

import type { Side } from '../constants';

const KEPT_ACCOUNT = 'Оставил данные аккаунта';

/**
 * Что сделать с записями телефона и аккаунта. «Из аккаунта» стирает гостевое сразу,
 * «Объединить» и «С телефона» уходят в перенос
 */
export const useGuestTransferFlow = () => {
  const router = useRouter();
  const userId = useKnownUserId();
  // Показали сами после входа — экран блокирующий, назад только через «Решу позже»
  const forced = useTransferPhase(userId, true) === 'choose';
  const [selected, setSelected] = useState<Side>('merge');
  const account = useAccountSummary();
  const phone = useQuery({
    queryKey: ['guest-transfer', 'phone', userId],
    queryFn: async () => ({ guest: await readGuestData(), accountPending: await hasAccountPending(userId!) }),
    enabled: userId !== undefined,
    // База телефона: сеть не нужна
    networkMode: 'always',
    staleTime: 0,
    gcTime: 0,
  });

  useEffect(() => {
    if (!forced) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => subscription.remove();
  }, [forced]);

  const leave = () => router.dismissTo(ROUTES.TODAY);

  return {
    account,
    phone,
    selected,
    select: setSelected,
    later: () => {
      if (userId !== undefined) postponeTransfer(userId);
      if (!forced && router.canGoBack()) router.back();
      else leave();
    },
    keep: () => {
      if (userId === undefined) return;
      if (selected === 'account') {
        dropGuestData(userId);
        toast.success(KEPT_ACCOUNT);
      } else if (account.data)
        setTransferRequest(userId, { type: selected === 'merge' ? 'merge' : 'replace', name: account.data.name });
      leave();
    },
    /** На телефоне одни настройки: заменять ими данные аккаунта нечего, их можно только убрать */
    discard: () => {
      if (userId === undefined) return;
      dropGuestData(userId);
      leave();
    },
  };
};
