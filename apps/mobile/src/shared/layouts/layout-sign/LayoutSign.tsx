import type { ReactNode } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { withUniwind } from 'uniwind';

import { ROUTES } from '@/shared/config/routes';
import { BrandMark } from '@/shared/ui/kit/BrandMark';
import { ScreenTitle } from '@/shared/ui/kit/ScreenTitle';
import { SoftTabs } from '@/shared/ui/kit/SoftTabs';

// contentContainerClassName доходит до contentContainerStyle только через withUniwind
const AwareScroll = withUniwind(KeyboardAwareScrollView);

const TABS = [
  { value: 'login', label: 'Вход' },
  { value: 'register', label: 'Новый' },
] as const;

type SignTab = (typeof TABS)[number]['value'];

type LayoutSignProps = {
  tab: SignTab;
  /** Строка над заголовком */
  lead: string;
  title: string;
  children: ReactNode;
};

// Рамка входа и регистрации: знак и переключатель сверху, заголовок, ниже форма.
// Всё идёт от верха, поэтому при клавиатуре и ошибках ничего не прыгает
export const LayoutSign = ({ tab, lead, title, children }: LayoutSignProps) => {
  const insets = useSafeAreaInsets();

  return (
    <View className="bg-background flex-1" style={{ paddingTop: insets.top }}>
      <AwareScroll
        bottomOffset={32}
        contentContainerClassName="px-inset pt-3"
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        alwaysBounceVertical={false}
        overScrollMode="never"
      >
        <View className="flex-row items-center justify-between gap-3">
          <BrandMark size="sm" />
          <SoftTabs
            ariaLabel="Вход или регистрация"
            options={TABS}
            value={tab}
            // replace, а не push: это две вкладки одного экрана, «назад» не должно ходить между ними
            onValueChange={(next) => {
              if (next !== tab) router.replace(next === 'login' ? ROUTES.LOGIN : ROUTES.REGISTER);
            }}
          />
        </View>

        <ScreenTitle title={title} lead={lead} className="mt-8 mb-6 px-0" />

        {children}
      </AwareScroll>
    </View>
  );
};
