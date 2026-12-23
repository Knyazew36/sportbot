import { useCallback, useEffect, useState } from 'react';

import { useResetAccountData } from '@sportbot/api/entities/guest-transfer';

import type { Problem } from '../constants';
import { cancelTransfer, runTransfer } from '../transfer';

export const useTransferGate = (userId: number) => {
  const { mutateAsync } = useResetAccountData();
  const [problem, setProblem] = useState<Problem | null>(null);

  const run = useCallback(
    (retry: boolean) =>
      void runTransfer(userId, () => mutateAsync(), retry).then(setProblem, (error: unknown) => {
        if (__DEV__) console.warn(`[transfer] сбой, userId=${userId}`, error);
        setProblem('move');
      }),
    [userId, mutateAsync],
  );

  useEffect(() => run(false), [run]);

  return {
    problem,
    retry: () => {
      setProblem(null);
      run(true);
    },
    cancel: () => cancelTransfer(userId),
  };
};
