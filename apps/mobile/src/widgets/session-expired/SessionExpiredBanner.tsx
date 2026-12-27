import { View } from 'react-native';
import { LogIn } from 'lucide-react-native';

import { useSessionExpired } from '@/shared/api';
import { ROUTES } from '@/shared/config/routes';
import { SoftLink } from '@/shared/ui/kit/SoftButton';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';

// Сервер перестал принимать токен, а человек тренируется дальше: записанное копится на телефоне.
// Без плашки он не узнал бы, что на сервер ничего не уходит
export const SessionExpiredBanner = () => {
  const expired = useSessionExpired();
  if (!expired) return null;

  return (
    <View className="px-gutter">
      <Tile tone="accent" className="gap-3">
        <View className="gap-1.5">
          <Title size="md">Сессия закончилась</Title>
          <Text size="sm">Всё записанное хранится на телефоне. Войдите — и оно уйдёт на сервер.</Text>
        </View>
        <SoftLink to={ROUTES.LOGIN} variant="primary" icon={LogIn}>
          Войти
        </SoftLink>
      </Tile>
    </View>
  );
};
