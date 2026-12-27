import { View } from 'react-native';
import { CloudOff } from 'lucide-react-native';

import type { DayToday } from '@sportbot/api/entities/day';

import { HeroCard } from '@/shared/ui/kit/HeroCard';
import { Icon } from '@/shared/ui/kit/Icon';
import { Text, Title } from '@/shared/ui/kit/Typography';

import { complexTitleSize } from '../../model/day-summary';

// Тренировку завершили без сети: сервер ещё считает её идущей, а человек уже закончил.
// Вместо «Продолжить» — спокойное «засчитается само»
export const QueuedCard = ({ workout }: { workout: NonNullable<DayToday['workout']> }) => (
  <HeroCard tone="calm" className="mx-gutter">
    <Title size={complexTitleSize(workout.complexName)} accessibilityRole="header">
      {workout.complexName}
    </Title>
    <View className="flex-row items-start gap-2">
      <Icon as={CloudOff} className="size-[18px] opacity-70" />
      <Text size="sm" className="flex-1 opacity-70">
        Сохранится, когда появится сеть. Приложение можно закрыть.
      </Text>
    </View>
  </HeroCard>
);
