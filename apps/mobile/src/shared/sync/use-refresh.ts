import { useState } from 'react';

import { useQueryClient } from '@tanstack/react-query';

import { useLocalDb } from '@/shared/db';

import { runSync } from './engine';

/** «Потянуть и обновить»: обмен с сервером (локальные экраны) и перезапрос серверных данных открытых экранов */
export const useRefresh = () => {
  const db = useLocalDb();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  const refresh = () => {
    setRefreshing(true);
    void Promise.allSettled([db ? runSync(db) : undefined, queryClient.refetchQueries({ type: 'active' })]).finally(() =>
      setRefreshing(false),
    );
  };

  return { refreshing, refresh };
};
