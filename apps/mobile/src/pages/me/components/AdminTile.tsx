import { View } from 'react-native';
import { Shield } from 'lucide-react-native';

import { useAdminCounters } from '@sportbot/api/entities/admin';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { NavTile } from '@/shared/ui/kit/NavTile';

// Вход в админку под карточкой: рендерится только администратору
export const AdminTile = () => {
  const counters = useAdminCounters();
  const pending =
    (counters.data?.requests ?? 0) + (counters.data?.complaints ?? 0) + (counters.data?.programReviews ?? 0);

  return (
    <View className="px-gutter">
      <NavTile
        layout="row"
        to={routeHref(ROUTES.ADMIN)}
        icon={Shield}
        title="Админка"
        summary={pending ? `ждут: ${pending}` : 'пользователи, модерация, справочник'}
        badge={pending}
      />
    </View>
  );
};
