import { View } from 'react-native';
import { Dumbbell, Layers, Shuffle, Timer } from 'lucide-react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';

import type { DayToday } from '@sportbot/api/entities/day';

import { EXERCISE_FORMS, SET_FORMS } from '@/shared/lib/plural-forms';
import { HeroCard, HeroChip, HeroFacts, HeroIconButton } from '@/shared/ui/kit/HeroCard';
import { KeyLink } from '@/shared/ui/kit/KeyButton';
import { Text, Title } from '@/shared/ui/kit/Typography';

import { dayCta } from '../../model/cta';
import { complexTitleSize, mainMuscles } from '../../model/day-summary';

// Тренировочный день, тренировки ещё не было: тренировка по очереди и «Начать»
export const PlanCard = ({ day, onOpenOther }: { day: DayToday; onOpenOther: () => void }) => {
  const complex = day.complex!;
  const index = day.complexes.findIndex((c) => c.id === complex.id);
  const sets = complex.exercises.reduce((sum, e) => sum + e.sets, 0);
  const muscles = mainMuscles(complex.exercises);
  const cta = dayCta(day);
  const facts = [
    { icon: Dumbbell, text: pluralize(complex.exercises.length, EXERCISE_FORMS) },
    { icon: Layers, text: pluralize(sets, SET_FORMS) },
    ...(complex.warmupMinutes ? [{ icon: Timer, text: `разминка ${complex.warmupMinutes} мин` }] : []),
  ];

  return (
    <HeroCard tone="plan" className="mx-gutter">
      <View className="flex-row items-center justify-between gap-3">
        <HeroChip className="shrink self-center">
          {complex.byQueue ? `По очереди, ${index + 1} из ${day.complexes.length}` : 'Вне очереди'}
        </HeroChip>
        <HeroIconButton
          icon={Shuffle}
          accessibilityLabel="Другая тренировка"
          disabled={day.complexes.length < 2}
          onPress={onOpenOther}
        />
      </View>
      <View className="gap-2.5">
        <Title size={complexTitleSize(complex.name)} accessibilityRole="header">
          {complex.name}
        </Title>
        {muscles ? <Text className="opacity-85">{muscles}</Text> : null}
      </View>
      <HeroFacts items={facts} />
      {cta?.href ? <KeyLink to={cta.href}>Начать тренировку</KeyLink> : null}
    </HeroCard>
  );
};
