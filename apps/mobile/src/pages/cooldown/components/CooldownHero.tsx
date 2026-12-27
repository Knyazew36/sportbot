import { View } from 'react-native';

import { HeroCard } from '@/shared/ui/kit/HeroCard';
import { Rise } from '@/shared/ui/kit/Reveal';
import { Text } from '@/shared/ui/kit/Typography';
import { Num } from '@/widgets/workout/Num';

// Главная цифра экрана заминки: подпись и крупное значение в тихой карточке
export const CooldownHero = ({ caption, value }: { caption: string; value: string }) => (
  <Rise>
    <View className="px-gutter">
      <HeroCard tone="calm" className="gap-2">
        <Text size="sm" tone="muted">
          {caption}
        </Text>
        <Num size="4xl" tone="primary" fit accessibilityRole="header">
          {value}
        </Num>
      </HeroCard>
    </View>
  </Rise>
);
