import { View } from 'react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';

import { motivationFor, type WorkoutSummary } from '@sportbot/api/entities/workout';

import { useProfile } from '@/shared/local/entities/profile';
import { DAY_FORMS } from '@/shared/lib/plural-forms';
import { FinishArt } from '@/shared/ui/kit/art-skia/FinishArt';
import { HeroCard } from '@/shared/ui/kit/HeroCard';
import { StatTiles } from '@/shared/ui/kit/StatTiles';
import { Text, Title } from '@/shared/ui/kit/Typography';

// Шапка итога: вердикт с фразой, время на финише и серия
export const SummaryHero = ({ summary }: { summary: WorkoutSummary }) => {
  const profile = useProfile();
  const counted = summary.status !== 'IN_PROGRESS';

  return (
    <View className="gap-2">
      <HeroCard tone="calm" className="mx-gutter gap-3">
        <View className="gap-1">
          <Text size="sm" className="text-sb-ink/55">
            Тренировка
          </Text>
          {/* Мягкий перенос: «засчитана» крупно не влезает в узкий экран целиком */}
          <Title size="3xl" accessibilityRole="header" className="text-sb-blue">
            {counted ? 'засчи\u00adтана' : 'идёт'}
          </Title>
        </View>
        {/* Фраза ждёт профиль: без пола сначала мелькнула бы нейтральная и сменилась */}
        {counted && profile.data && (
          <Text className="text-sb-ink/55">{motivationFor(summary.workoutId, profile.data.gender)}</Text>
        )}
        {/* Засчитана — гиря рвёт финишную ленту; пока идёт, финиша ещё не было */}
        {counted && <FinishArt className="-mx-5" />}
      </HeroCard>
      {/* Длительность — от «Начать» до «Завершить»: разминка, подходы и отдых вместе */}
      <StatTiles
        className="px-gutter"
        items={[
          { value: summary.minutes, unit: 'мин', label: 'длительность' },
          { value: pluralize(summary.currentStreak, DAY_FORMS), label: 'серия' },
        ]}
      />
    </View>
  );
};
