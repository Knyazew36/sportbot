import type { ReactNode } from 'react';
import { useSegments } from 'expo-router';

import { useIsGuest } from '@/shared/api';
import { Button } from '@/shared/ui/kit/Button';
import { Notice } from '@/shared/ui/kit/Notice';
import { Rise } from '@/shared/ui/kit/Reveal';
import { Screen } from '@/shared/ui/kit/Screen';
import { TopBar } from '@/shared/ui/kit/ScreenHeader';

import { back, openLogin } from './navigation';

/** Заглушка на месте того, что без сервера не работает: причина одной фразой и вход */
export const AccountRequired = ({ reason }: { reason: string }) => {
  const inWorkout = (useSegments() as string[]).includes('workout');
  return (
    <Rise className="px-gutter">
      <Notice title="Нужен аккаунт" description={reason}>
        <Button block onPress={() => openLogin(inWorkout)}>
          Войти
        </Button>
      </Notice>
    </Rise>
  );
};

type AccountOnlyProps = { reason: string; children: ReactNode };

/** Гостю — заглушка. Дети не монтируются, значит и их запросы на сервер не уходят */
export const AccountOnly = ({ reason, children }: AccountOnlyProps) =>
  useIsGuest() ? <AccountRequired reason={reason} /> : children;

/** То же для экрана целиком */
export const AccountOnlyScreen = ({ title, reason, children }: AccountOnlyProps & { title: string }) =>
  useIsGuest() ? (
    <Screen fullscreen header={<TopBar back={back} title={title} />}>
      <AccountRequired reason={reason} />
    </Screen>
  ) : (
    children
  );
