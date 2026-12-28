import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useLocalDb } from '@/shared/db';
import { META_KEYS, writeMeta } from '@/shared/db/meta';
import { useMetaValue } from '@/shared/db/use-meta';

import { healthStatus, requestHealthAccess } from './health-connect';
import { checkWorkoutHealth, importWorkoutHealth } from './import-health';

export const useHealthStatus = () =>
  useQuery({ queryKey: ['health', 'status'], queryFn: healthStatus, networkMode: 'always' });

export const useHealthCheck = () => {
  const db = useLocalDb()!;
  return useMutation({
    networkMode: 'always',
    mutationFn: () => checkWorkoutHealth(db),
    // Тост не нужен: результат проверки показан прямо под кнопкой
    meta: { local: true, skipSuccessToast: true },
  });
};

export const useHealthConnection = () => {
  const db = useLocalDb()!;
  const client = useQueryClient();
  const enabled = useMetaValue(db, META_KEYS.healthEnabled) === '1';

  const connect = useMutation({
    networkMode: 'always',
    mutationFn: async () => {
      if (!(await requestHealthAccess())) throw new Error('Доступ к пульсу не выдан — разрешите его в Health Connect');
      writeMeta(db, META_KEYS.healthEnabled, '1');
      await importWorkoutHealth(db);
    },
    onSettled: () => client.invalidateQueries({ queryKey: ['health'] }),
    meta: { local: true, successMessage: 'Часы подключены' },
  });

  const disconnect = useMutation({
    networkMode: 'always',
    mutationFn: async () => writeMeta(db, META_KEYS.healthEnabled, '0'),
    meta: { local: true, successMessage: 'Пульс с часов больше не читаем' },
  });

  return { enabled, connect, disconnect };
};
