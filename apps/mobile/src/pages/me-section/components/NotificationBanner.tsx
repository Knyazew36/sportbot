import { BellOff } from 'lucide-react-native';

import { Banner } from '@/shared/ui/kit/Banner';

import { useNotificationAccess } from '../model/use-notification-access';

// Без разрешения напоминания стоят в расписании, но на экране не появятся
export const NotificationBanner = () => {
  const { access, allow } = useNotificationAccess();
  if (!access || access === 'granted') return null;

  return (
    <Banner tone="warn" icon={BellOff} action={{ label: access === 'blocked' ? 'Настройки' : 'Разрешить', onPress: allow }}>
      Уведомления выключены
    </Banner>
  );
};
