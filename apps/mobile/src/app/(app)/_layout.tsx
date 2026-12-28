import { useEffect, type ReactNode } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { Stack, usePathname, useRouter } from 'expo-router';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { logout } from '@sportbot/api/entities/session';
import { useSportUser } from '@sportbot/api/entities/sport-user';

import { isSessionUserConfirmed, useIsAuthenticated, useIsGuest, useKnownUserId, useSessionExpired, useTransferPhase } from '@/shared/api';
import { ROUTES, routeHref } from '@/shared/config/routes';
import { DbProvider, GUEST_DB_KEY, useLocalDb } from '@/shared/db';
import { KeptCopyWatcher } from '@/features/guest-transfer/KeptCopyWatcher';
import { TransferGate } from '@/features/guest-transfer/TransferGate';
import { FastingAutoStart } from '@/features/fasting-auto-start/FastingAutoStart';
import { FastingReminders } from '@/features/fasting-reminders/FastingReminders';
import { syncFastingReminders } from '@/features/fasting-reminders/schedule';
import { HealthImporter } from '@/features/health-connect/HealthImporter';
import { PlanReminders } from '@/features/plan-reminders/PlanReminders';
import { syncPlanReminders } from '@/features/plan-reminders/schedule';
import { useOnboardedLocally } from '@/shared/local/entities/onboarding';
import { SyncRunner } from '@/shared/sync';
import OnboardingPage from '@/pages/onboarding/OnboardingPage';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { UndoBar } from '@/shared/ui/kit/UndoBar';
import { tabBarHeight } from '@/shared/ui/kit/tab-bar';
import { isTabPath } from '@/widgets/bottom-nav/nav';
import { FastingWidgetSync } from '@/widgets/fasting-widget/FastingWidgetSync';
import { resetFastingWidget } from '@/widgets/fasting-widget/model/sync';
import { CurrentWorkoutBar } from '@/widgets/live-workout-bar/CurrentWorkoutBar';

/**
 * Не пройден онбординг — вместо приложения настройка, стек не монтируется: «Сегодня» не мелькает и мимо не пройти.
 * Под базой: настройку, законченную офлайн, сервер узнает только синком, а пускать дальше надо сразу
 */
const OnboardingGate = ({
  serverOnboarded,
  serverPending,
  paused,
  children,
}: {
  serverOnboarded: boolean | undefined;
  serverPending: boolean;
  paused: boolean;
  children: ReactNode;
}) => {
  const local = useOnboardedLocally();
  const db = useLocalDb();
  // Закончил хоть где-то — пройдено: в боте (телефон ещё не синкался) или на телефоне (сервер ещё не знает)
  const onboarded = serverOnboarded || !!local.data?.done;
  // Без сети сервер молчит, а база ещё открывается или пуста: на настройку не уводим, пока не знаем
  // Пока база не прочитана, «нет» сервера не решает: настройку могли закончить гостем, а очередь ещё не ушла
  const undecided =
    serverOnboarded === undefined ? local.data?.done == null : !serverOnboarded && (!db || local.data === undefined);

  if (paused || onboarded) return children;
  // База прочитана, сервер не грузится и всё равно неизвестно (офлайн, пустая база) — пускаем, а не крутим вечно
  if (!undecided) return <OnboardingPage />;
  if (!db || local.data === undefined || serverPending) {
    return (
      <View className="bg-background flex-1 items-center justify-center">
        <ActivityIndicator colorClassName="accent-primary" size="large" />
      </View>
    );
  }
  return children;
};

/** После входа в аккаунте уже есть данные — показать экран выбора и держать на нём */
const TransferRedirect = ({ choose }: { choose: boolean }) => {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (choose && pathname !== ROUTES.GUEST_TRANSFER) router.push(routeHref(ROUTES.GUEST_TRANSFER));
  }, [choose, pathname, router]);

  return null;
};

// Гвард приложения: без аккаунта и не гостем — на приветствие, онбординг — OnboardingGate.
// Гость — тоже вошедший: его база на телефоне, сервер не спрашиваем, онбординг решает только база.
// Протухший токен — не выход: профиль сохранён на телефоне, работаем офлайн, синк ждёт входа (SessionExpiredBanner)
const AppGuard = () => {
  const isAuthenticated = useIsAuthenticated();
  const expired = useSessionExpired();
  const guest = useIsGuest();
  // Аккаунт по памяти телефона: кеш профиля живёт сутки, а пускать в зале надо и через неделю
  const knownUserId = useKnownUserId();
  // Профиль создаётся первым запросом (miniapp/me), в нём же флаг онбординга — второй запрос не нужен
  const me = useSportUser({ enabled: isAuthenticated });
  const pathname = usePathname();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // Смотрим на данные, а не на isSuccess: после неудачного обновления без сети статус error,
  // но сохранённый профиль остаётся. Нет и его — онбординг решает база телефона (OnboardingGate)
  const onboarded = me.data?.onboarded;
  const serverUserId = me.data?.userId;
  const userId = serverUserId ?? knownUserId;
  const dbKey = guest ? GUEST_DB_KEY : userId;
  // Записи телефона после входа: пока их переносят, базу аккаунта никто не открывает
  const transfer = useTransferPhase(guest ? undefined : userId, isAuthenticated);

  // Профиль из хранилища токен не подтверждает, а без подтверждения синк стоит — спрашиваем сервер
  const { refetch } = me;
  useEffect(() => {
    if (isAuthenticated && !isSessionUserConfirmed()) void refetch({ cancelRefetch: false });
  }, [isAuthenticated, refetch]);

  // Протухший токен — не выход: аккаунт на телефоне известен, работаем на его базе
  const signedIn = isAuthenticated || expired || guest;

  // Вышли или стёрли гостя — напоминания прежних данных не остаются, виджет голодания — «не настроено»
  useEffect(() => {
    if (!signedIn) {
      syncPlanReminders([]);
      syncFastingReminders([]);
      resetFastingWidget();
    }
  }, [signedIn]);

  useEffect(() => {
    if (!signedIn) router.replace(ROUTES.WELCOME);
  }, [signedIn, router]);

  // Аккаунт неизвестен (первый запуск после входа): загрузка или ошибка с «Повторить»
  if (!signedIn || dbKey === undefined) {
    return (
      <Screen fullscreen scroll={false}>
        <SoftQueryState query={me}>{() => null}</SoftQueryState>
        {/* Профиль не грузится — без выхода тупик: после него открыта гостевая база */}
        {isAuthenticated && (
          <SoftButton variant="ghost" className="self-center" onPress={logout}>
            Выйти
          </SoftButton>
        )}
      </Screen>
    );
  }

  if (transfer === 'gate' && userId !== undefined) return <TransferGate userId={userId} />;

  // Плашка отмены — над всем стеком: правят и на экранах поверх табов (редактор программы).
  // Над меню, если открыт раздел, иначе над жестовой полосой — как navVisible у UndoBar фронта
  const undoBottom = isTabPath(pathname) ? tabBarHeight(insets.bottom) + 12 : Math.max(16, insets.bottom + 8);

  return (
    // Локальная база — своя на пользователя: key пересоздаёт всё под ней при смене аккаунта
    <DbProvider key={dbKey} dbKey={dbKey}>
      <SyncRunner />
      <HealthImporter />
      <PlanReminders />
      <FastingAutoStart />
      <FastingReminders />
      <FastingWidgetSync />
      {typeof dbKey === 'number' && <KeptCopyWatcher userId={dbKey} />}
      <TransferRedirect choose={transfer === 'choose'} />
      {/* Свой хост шторок под базой: портал gorhom не переносит контекст, и в шторках корневого хоста
          useLocalDb() был null — правки из шторок падали с «база ещё открывается» */}
      <BottomSheetModalProvider>
        <OnboardingGate
          serverOnboarded={onboarded}
          serverPending={me.isLoading}
          paused={transfer === 'choose' || pathname === ROUTES.GUEST_TRANSFER}
        >
          {/* Живая полоса — над всем стеком, одна на приложение: переходы между экранами её не перерисовывают */}
          <CurrentWorkoutBar>
            <Stack screenOptions={{ headerShown: false }}>
              {/* Тренировка — поверх табов целиком: меню на ней не нужно. Жестом не закрывается: уход спрашивает LeaveDialog */}
              <Stack.Screen name="workout" options={{ presentation: 'fullScreenModal', gestureEnabled: false }} />
              {/* Свайпом назад выбор не обходят — только «Решу позже» */}
              <Stack.Screen name="guest-transfer" options={{ gestureEnabled: false }} />
            </Stack>
            <UndoBar bottom={undoBottom} />
          </CurrentWorkoutBar>
        </OnboardingGate>
      </BottomSheetModalProvider>
    </DbProvider>
  );
};

// Приложение целиком: табы, тренировка поверх них, онбординг. Кабинета организаций нет (MOBILE_TZ.md)
export default function LayoutApp() {
  return <AppGuard />;
}
