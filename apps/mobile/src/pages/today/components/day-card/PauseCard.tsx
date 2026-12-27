import { View } from 'react-native';
import { Pause } from 'lucide-react-native';

import type { DayToday } from '@sportbot/api/entities/day';
import { useIsGuest } from '@/shared/api';
import { useEndPause } from '@/shared/local/entities/day';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { formatDate } from '@/shared/lib/format';
import { HeroCard } from '@/shared/ui/kit/HeroCard';
import { IconBadge } from '@/shared/ui/kit/IconBadge';
import { SoftButton, SoftLink } from '@/shared/ui/kit/SoftButton';
import { Text, Title } from '@/shared/ui/kit/Typography';

// Пауза: бот молчит, серия заморожена. Срок вышел — вопрос «Возвращаемся?» (business-tz, 8.5)
export const PauseCard = ({ pause }: { pause: NonNullable<DayToday['pause']> }) => {
  const end = useEndPause();
  const guest = useIsGuest();

  if (pause.expired) {
    return (
      <HeroCard tone="calm" className="mx-gutter">
        <Title size="2xl" accessibilityRole="header">
          Возвращаемся?
        </Title>
        <View className="flex-row gap-2.5">
          <SoftButton variant="primary" size="lg" className="flex-1" disabled={end.isPending} onPress={() => end.mutate()}>
            Да
          </SoftButton>
          <SoftLink to={routeHref(ROUTES.ME_SECTION, { section: 'training' })} size="lg" className="flex-1">
            Продлить
          </SoftLink>
        </View>
      </HeroCard>
    );
  }

  return (
    <HeroCard tone="calm" className="mx-gutter">
      <IconBadge icon={Pause} />
      <View className="gap-1.5">
        <Title size="2xl" accessibilityRole="header">
          На паузе
        </Title>
        <Text className="text-sb-ink/55">{pause.endDate ? `до ${formatDate(pause.endDate, 'd MMMM')}` : 'до отмены'}</Text>
        <Text size="sm" className="text-sb-ink/55">
          {guest ? 'Серия сохранена' : 'Бот молчит, серия сохранена'}
        </Text>
      </View>
      <SoftButton variant="primary" size="lg" disabled={end.isPending} onPress={() => end.mutate()}>
        Снять паузу
      </SoftButton>
    </HeroCard>
  );
};
