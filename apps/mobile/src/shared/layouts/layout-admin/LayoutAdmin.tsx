import { ActivityIndicator, View } from 'react-native';
import { Redirect, Stack } from 'expo-router';
import { WifiOff } from 'lucide-react-native';

import { useSportUser } from '@sportbot/api/entities/sport-user';

import { useIsGuest, useIsOnline } from '@/shared/api';
import { ROUTES } from '@/shared/config/routes';
import { SoftEmpty } from '@/shared/ui/kit/SoftEmpty';

// Гвард админки, как в вебе: только администратору. Админка работает только онлайн и в базу телефона не пишет
export const LayoutAdmin = () => {
  const guest = useIsGuest();
  const online = useIsOnline();
  const me = useSportUser({ enabled: !guest });

  if (guest) return <Redirect href={ROUTES.ME} />;
  if (!me.data && me.isLoading) {
    return (
      <View className="bg-background flex-1 items-center justify-center">
        <ActivityIndicator colorClassName="accent-primary" size="large" />
      </View>
    );
  }
  if (!me.data?.isAdmin) return <Redirect href={ROUTES.ME} />;

  return (
    <View className="flex-1">
      <Stack screenOptions={{ headerShown: false }} />
      {/* Поверх стека, а не вместо него: моргнувшая сеть не должна стирать набранное в форме */}
      {!online ? (
        <View className="bg-background absolute inset-0 justify-center">
          <SoftEmpty icon={WifiOff} title="Нет интернета" description="Админка работает только онлайн." className="mx-gutter" />
        </View>
      ) : null}
    </View>
  );
};
