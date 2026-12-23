import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { router } from 'expo-router';

import { useIsAuthenticated, useIsGuest, useSessionExpired } from '@/shared/api';
import { ROUTES } from '@/shared/config/routes';

// Корень: с аккаунтом (в том числе с протухшим токеном) или гостем — в приложение, иначе — на приветствие.
// Дальше (app) решает про онбординг
export default function Index() {
  const isAuthenticated = useIsAuthenticated();
  const expired = useSessionExpired();
  const guest = useIsGuest();
  const inside = isAuthenticated || expired || guest;

  useEffect(() => {
    router.replace(inside ? ROUTES.TODAY : ROUTES.WELCOME);
  }, [inside]);

  return (
    <View className="bg-background flex-1 items-center justify-center">
      <ActivityIndicator colorClassName="accent-primary" size="large" />
    </View>
  );
}
