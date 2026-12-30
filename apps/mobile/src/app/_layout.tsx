import '@/shared/monitoring/instrument';
import '../global.css';
import '@/shared/api/setup';

import { useCallback, useEffect, useState } from 'react';

import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { PortalHost } from '@rn-primitives/portal';
import * as Sentry from '@sentry/react-native';
import { useFonts } from '@expo-google-fonts/golos-text';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { Stack, type ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { Pressable, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { useReducedMotion } from 'react-native-reanimated';

import { registerWorkoutQueue } from '@sportbot/api/entities/workout';
import { useScreenTracking } from '@/shared/analytics/use-screen-tracking';
import { getPersistOptions, queryClient, resumePersistedMutations } from '@/shared/api/query-client';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';
import { fontSources } from '@/shared/theme/fonts';
import { Toaster } from '@/shared/ui/kit/Toaster';
import { IntroPoster } from '@/widgets/intro-splash/IntroPoster';
import { UpdateGate } from '@/widgets/update-gate/UpdateGate';

// Ошибка рендера в любом экране: без границы пользователь увидел бы белый экран
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  // Ошибку перехватывает роутер, до глобального обработчика она не доходит
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <View className="bg-sb-paper flex-1 items-center justify-center gap-4 px-6">
      <Text className="text-sb-ink text-center text-lg font-semibold">Что-то пошло не так</Text>
      <Text className="text-sb-ink text-center text-sm opacity-70">{error.message}</Text>
      <Pressable onPress={retry} className="bg-sb-blue rounded-key px-6 py-4 active:opacity-80">
        <Text className="text-sb-paper font-semibold">Попробовать снова</Text>
      </Pressable>
    </View>
  );
}

// До восстановления кеша: восстановленной из хранилища мутации нужен mutationFn.
// Без этого подходы, правки и завершение тренировки падали с «No mutationFn found»
registerWorkoutQueue(queryClient);

// Сплэш держим, пока не догрузились шрифты: без них первая отрисовка дёрнется
SplashScreen.preventAutoHideAsync().catch(() => undefined);

function LayoutRoot() {
  const [fontsLoaded, fontError] = useFonts(fontSources);
  const [persistOptions] = useState(getPersistOptions);
  // Заставка один раз на запуск, поверх экранов; кто просил систему меньше анимаций — сразу в приложение
  const reduced = useReducedMotion();
  const [intro, setIntro] = useState(!reduced);
  const hideIntro = useCallback(() => setIntro(false), []);
  useScreenTracking();

  useEffect(() => {
    if (fontsLoaded || fontError) void SplashScreen.hideAsync();
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    // Фон по умолчанию — бумага темы: всё, что не закрасил экран (переходы, шторки, клавиатура), не светит белым
    <GestureHandlerRootView className="bg-sb-paper flex-1">
      {/* Клавиатура для KeyboardAwareScrollView: с edge-to-edge Android сам окно не сдвигает */}
      <KeyboardProvider>
      <ThemeProvider>
        <PersistQueryClientProvider
          client={queryClient}
          persistOptions={persistOptions}
          onSuccess={resumePersistedMutations}
        >
          {/* Шторки рисуются здесь, поверх экранов, но внутри темы и клиента запросов */}
          <BottomSheetModalProvider>
            <Stack screenOptions={{ headerShown: false }} />
          </BottomSheetModalProvider>
          {/* Старую версию закрывает целиком; под тостами, чтобы их было видно */}
          <UpdateGate />
          <Toaster />
          {/* Диалоги подтверждения (AlertDialog) — последним, поверх всего */}
          <PortalHost />
        </PersistQueryClientProvider>
        {/* Последним, поверх всего: шрифты к этому моменту уже загружены */}
        {intro && <IntroPoster onDone={hideIntro} />}
      </ThemeProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}

export default Sentry.wrap(LayoutRoot);
