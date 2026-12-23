import type { ReactNode } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { withUniwind } from 'uniwind';

import { ROUTES } from '@/shared/config/routes';
import { BrandMark } from '@/shared/ui/kit/BrandMark';
import { Segmented } from '@/shared/ui/kit/Segmented';
import { Lead, Poster } from '@/shared/ui/kit/Typography';

// contentContainerClassName доходит до contentContainerStyle только через withUniwind
const AwareScroll = withUniwind(KeyboardAwareScrollView);

const TABS = [
  { value: 'login', label: 'Вход' },
  { value: 'register', label: 'Новый' },
] as const;

type SignTab = (typeof TABS)[number]['value'];

type LayoutSignProps = {
  tab: SignTab;
  /** Вводная строка антиквой над заголовком */
  lead: string;
  /** Одно короткое слово: длинное на узком экране не влезает в плакатный кегль */
  title: string;
  children: ReactNode;
};

// Рамка входа и регистрации: знак и переключатель сверху, плакатное слово, ниже бланк.
// Всё идёт от верха, поэтому при клавиатуре и ошибках ничего не прыгает
export const LayoutSign = ({ tab, lead, title, children }: LayoutSignProps) => {
  const insets = useSafeAreaInsets();

  return (
    <View className="bg-background flex-1" style={{ paddingTop: insets.top }}>
      <AwareScroll
        bottomOffset={32}
        contentContainerClassName="px-5 pt-3"
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        alwaysBounceVertical={false}
        overScrollMode="never"
      >
        <View className="flex-row items-center justify-between">
          <BrandMark size="sm" />
          <Segmented
            options={TABS}
            value={tab}
            // replace, а не push: это две вкладки одного экрана, «назад» не должно ходить между ними
            onValueChange={(next) => {
              if (next !== tab) router.replace(next === 'login' ? ROUTES.LOGIN : ROUTES.REGISTER);
            }}
          />
        </View>

        <View className="mt-6 mb-5">
          <Lead size="md" tone="muted">
            {lead}
          </Lead>
          <Poster size="5xl" className="leading-[104px]">
            {title}
          </Poster>
          <View className="bg-sb-blue h-2 w-16" />
        </View>

        {children}
      </AwareScroll>
    </View>
  );
};
