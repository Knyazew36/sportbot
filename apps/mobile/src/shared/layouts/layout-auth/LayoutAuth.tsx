import type { ReactNode } from 'react';
import { View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { withUniwind } from 'uniwind';
import type { LucideIcon } from 'lucide-react-native';

import { Icon } from '@/shared/ui/kit/Icon';
import { ScreenTitle } from '@/shared/ui/kit/ScreenTitle';

// contentContainerClassName доходит до contentContainerStyle только через withUniwind
const AwareScroll = withUniwind(KeyboardAwareScrollView);

type LayoutAuthProps = {
  title: string;
  /** Строка над заголовком */
  lead?: string;
  description?: string;
  /** Значок шага в круге над заголовком */
  icon?: LucideIcon;
  /** Своё содержимое на месте значка — знак на приветствии */
  top?: ReactNode;
  /** Тихий фон под содержимым, начинается под знаком */
  backdrop?: ReactNode;
  children: ReactNode;
  /** Переходы под формой */
  footer?: ReactNode;
};

// Общая рамка страниц входа: значок сверху, заголовок и форма прижаты к низу, под большой палец.
// Свободное место уходит в зазор под значком. Клавиатура не закрывает поля: скролл сам докручивает
// поле в фокусе над ней — и на iOS, и на Android
export const LayoutAuth = ({ title, lead, description, icon, top, backdrop, children, footer }: LayoutAuthProps) => {
  const insets = useSafeAreaInsets();

  return (
    <View className="bg-background flex-1" style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
      {backdrop ? (
        <View pointerEvents="none" className="absolute inset-x-0" style={{ top: insets.top + 88 }}>
          {backdrop}
        </View>
      ) : null}
      <AwareScroll
        // Над клавиатурой видно не только поле, но и его подпись ошибки
        bottomOffset={32}
        contentContainerClassName="px-inset grow pt-6 pb-4"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        // Влезло в экран — не тянется: отскок пустого листа выглядел как лишний скролл
        alwaysBounceVertical={false}
        overScrollMode="never"
      >
        {icon ? (
          <View className="bg-sb-ink/6 size-14 items-center justify-center rounded-full">
            <Icon as={icon} className="text-sb-ink size-6" />
          </View>
        ) : null}
        {top}

        <View className="min-h-6 grow" />

        <ScreenTitle title={title} lead={lead} description={description} className="px-0" />

        <View className="mt-7">{children}</View>

        {footer ? <View className="mt-3 items-center">{footer}</View> : null}
      </AwareScroll>
    </View>
  );
};
