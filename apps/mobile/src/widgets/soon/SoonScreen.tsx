import { router } from 'expo-router';

import { ROUTES } from '@/shared/config/routes';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftButton, SoftLink } from '@/shared/ui/kit/SoftButton';
import { SoftScreenState } from '@/shared/ui/kit/SoftScreenState';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';

// Временная заглушка экрана, пока он не перенесён из Mini App — порт pages/soon.
// Виджет, потому что ей же отвечают ещё не перенесённые разделы профиля
// Ссылки на него уже ведут с перенесённых экранов, чтобы переход не падал
export const SoonScreen = () => (
  <Screen fullscreen header={<SoftTopBar onBack={router.canGoBack() ? () => router.back() : undefined} title="Спортбот" />}>
    <SoftScreenState
      state="empty"
      title="Скоро"
      description="Экран переносится в приложение. Пока им можно пользоваться в боте."
      action={
        router.canGoBack() ? (
          <SoftButton variant="tonal" onPress={() => router.back()}>
            Назад
          </SoftButton>
        ) : (
          <SoftLink to={ROUTES.TODAY} variant="tonal">
            На «Сегодня»
          </SoftLink>
        )
      }
    />
  </Screen>
);
