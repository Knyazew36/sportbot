import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSegments } from 'expo-router';
import { LogIn } from 'lucide-react-native';

import { useIsGuest } from '@/shared/api';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';

import { back, openLogin } from './navigation';

/** Заглушка на месте того, что без сервера не работает: причина одной фразой и вход */
export const AccountRequired = ({ reason }: { reason: string }) => {
  const inWorkout = (useSegments() as string[]).includes('workout');
  return (
    <View className="px-gutter">
      <Tile className="gap-4">
        <View className="gap-1.5">
          <Title size="lg" accessibilityRole="header">
            Нужен аккаунт
          </Title>
          <Text size="sm" className="text-sb-ink/70">
            {reason}
          </Text>
        </View>
        <SoftButton variant="primary" size="lg" icon={LogIn} onPress={() => openLogin(inWorkout)}>
          Войти
        </SoftButton>
      </Tile>
    </View>
  );
};

type AccountOnlyProps = { reason: string; children: ReactNode };

/** Гостю — заглушка. Дети не монтируются, значит и их запросы на сервер не уходят */
export const AccountOnly = ({ reason, children }: AccountOnlyProps) =>
  useIsGuest() ? <AccountRequired reason={reason} /> : children;

/** То же для экрана целиком */
export const AccountOnlyScreen = ({ title, reason, children }: AccountOnlyProps & { title: string }) =>
  useIsGuest() ? (
    <Screen fullscreen header={<SoftTopBar onBack={back} title={title} />}>
      <AccountRequired reason={reason} />
    </Screen>
  ) : (
    children
  );
