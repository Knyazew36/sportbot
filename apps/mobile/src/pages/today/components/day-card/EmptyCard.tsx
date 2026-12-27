import { View } from 'react-native';

import { ROUTES } from '@/shared/config/routes';
import { HeroCard } from '@/shared/ui/kit/HeroCard';
import { SoftLink } from '@/shared/ui/kit/SoftButton';
import { Text, Title } from '@/shared/ui/kit/Typography';

// Нет активной программы или в ней нет комплексов: бот не может предложить тренировку
export const EmptyCard = () => (
  <HeroCard tone="calm" className="mx-gutter">
    <View className="gap-2.5">
      <Title size="2xl" accessibilityRole="header">
        Программы пока нет
      </Title>
      <Text className="text-sb-ink/55">
        Возьми готовый шаблон или собери свою — и бот будет выдавать тренировки по очереди.
      </Text>
    </View>
    <View className="gap-2.5">
      <SoftLink to={ROUTES.PROGRAMS} variant="primary" size="lg">
        Взять шаблон
      </SoftLink>
      <SoftLink to={ROUTES.PROGRAMS} size="lg">
        Собрать свою
      </SoftLink>
    </View>
  </HeroCard>
);
