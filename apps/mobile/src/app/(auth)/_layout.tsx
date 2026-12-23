import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';

import { useIsAuthenticated } from '@/shared/api';
import { ROUTES } from '@/shared/config/routes';

// С токеном здесь делать нечего — на «Сегодня». Гостю можно: он идёт сохраняться в аккаунт
const AuthGuard = () => {
  const isAuthenticated = useIsAuthenticated();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    // dismissTo, а не replace: гость пришёл из приложения, и второй экземпляр (app) поверх первого не нужен
    if (isAuthenticated) router.dismissTo(ROUTES.TODAY);
  }, [isAuthenticated, router, segments]);

  return null;
};

// Стек входа: экраны поверх сплэша, без шапки. Навигация «назад» — системная (Android) и жест (iOS)
export default function LayoutAuth() {
  return (
    <>
      <AuthGuard />
      <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />
    </>
  );
}
