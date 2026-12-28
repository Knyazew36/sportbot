import { useState } from 'react';
import { View } from 'react-native';
import { X } from 'lucide-react-native';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { HeroIconButton } from '@/shared/ui/kit/HeroCard';
import { SoftLink } from '@/shared/ui/kit/SoftButton';
import { Text, TextClassContext, Title } from '@/shared/ui/kit/Typography';

import { FastingPromoDial } from './FastingPromoDial';
import { FastingPromoSheen } from './FastingPromoSheen';

// Баннер голодания на главной: свой цвет, живая дуга и блик, чтобы его не пролистали.
// Закрывается крестиком и больше не появляется
export const FastingPromo = ({ onDismiss }: { onDismiss: () => void }) => {
  const [width, setWidth] = useState(0);

  return (
    <TextClassContext.Provider value="text-sb-paper">
      <View
        accessibilityLabel="Интервальное голодание"
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        className="bg-sb-fast rounded-hero mx-gutter gap-4 overflow-hidden p-5"
      >
        <FastingPromoSheen width={width} />
        <View className="flex-row items-center gap-4 pr-9">
          <FastingPromoDial />
          <View className="min-w-0 flex-1 gap-1">
            <Title size="lg" accessibilityRole="header">
              Интервальное голодание
            </Title>
            <Text size="sm" className="opacity-80">
              Окно еды по часам, напоминания и серия
            </Text>
          </View>
        </View>
        <SoftLink to={routeHref(ROUTES.FASTING_SETUP)} variant="paper" size="lg">
          Настроить
        </SoftLink>
        <HeroIconButton
          icon={X}
          accessibilityLabel="Скрыть баннер"
          className="bg-sb-paper/15 absolute top-3 right-3 size-9"
          onPress={onDismiss}
        />
      </View>
    </TextClassContext.Provider>
  );
};
