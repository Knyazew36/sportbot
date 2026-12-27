import { View } from 'react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';

import type { DayToday } from '@sportbot/api/entities/day';

import { formatUpcoming } from '@/shared/lib/format';
import { EXERCISE_FORMS } from '@/shared/lib/plural-forms';
import { RestArt } from '@/shared/ui/kit/art-skia/RestArt';
import { HeroCard } from '@/shared/ui/kit/HeroCard';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { Text, Title } from '@/shared/ui/kit/Typography';

import { dayCta } from '../../model/cta';

// День отдыха: когда следующая и что там; можно всё равно потренироваться (внеплановая, 7.2)
export const RestCard = ({ day, onOpenPick }: { day: DayToday; onOpenPick: () => void }) => {
  const cta = dayCta(day);
  const next = day.next;

  return (
    <HeroCard tone="calm" className="mx-gutter">
      <RestArt className="-my-2" />
      {next && (
        <View className="gap-1.5">
          <Text size="sm" className="text-sb-ink/55">
            {next.date ? `Следующая, ${formatUpcoming(next.date, day.date)}` : 'Следующая'}
          </Text>
          <Title size="xl">{next.complexName}</Title>
          <Text size="sm" className="text-sb-ink/55">
            {pluralize(next.exerciseCount, EXERCISE_FORMS)}
          </Text>
        </View>
      )}
      {cta?.pick && (
        <SoftButton size="lg" onPress={onOpenPick}>
          Потренироваться сегодня
        </SoftButton>
      )}
    </HeroCard>
  );
};
