import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import {
  ensureNotificationPermission,
  getNotificationAccess,
  type NotificationAccess,
  openNotificationSettings,
} from '@/shared/lib/notification-permission';

/** Разрешение на уведомления: перечитываем при возврате в приложение — могли включить в настройках */
export const useNotificationAccess = () => {
  const [access, setAccess] = useState<NotificationAccess>();

  const read = useCallback(() => void getNotificationAccess().then(setAccess).catch(() => {}), []);

  useEffect(() => {
    read();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') read();
    });
    return () => sub.remove();
  }, [read]);

  const allow = () =>
    access === 'blocked' ? void openNotificationSettings() : void ensureNotificationPermission().then(setAccess);

  return { access, allow };
};
