import { View } from 'react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';

import {
  successDays,
  VACUUM_MAX_LEVEL,
  VACUUM_SUCCESS_DAYS,
  type VacuumLevel,
  type VacuumPose,
  type VacuumSessionProgress,
} from '@sportbot/api/entities/vacuum';

import { SET_FORMS } from '@/shared/lib/plural-forms';
import { HeroCard, HeroStat, HeroStats } from '@/shared/ui/kit/HeroCard';
import { SegmentBar } from '@/shared/ui/kit/SegmentBar';
import { Poster, Text } from '@/shared/ui/kit/Typography';
import { POSE_LABEL } from '@/widgets/vacuum/labels';

type LevelHeroProps = { level: VacuumLevel; pose: VacuumPose; suggested: boolean; history: VacuumSessionProgress[] };

// Выбранный уровень крупно: цель и сколько успешных дней осталось до следующего
export const LevelHero = ({ level, pose, suggested, history }: LevelHeroProps) => {
  const days = Math.min(VACUUM_SUCCESS_DAYS, successDays(history, pose, level.level));

  return (
    <View className="px-gutter">
      <HeroCard tone="plan" className="gap-4">
        <View className="gap-1">
          <Text size="sm" className="opacity-85">
            {suggested ? 'Предложенный уровень' : 'Выбранный уровень'}
          </Text>
          {/* У «У» хвост ниже базовой линии, а при плакатном межстрочном Android его срезает: строка выше,
              лишнее гасит отступ обёртки (на самом Poster marginTop занят под iOS) */}
          <View className="-my-2">
            <Poster size="2xl" accessibilityRole="header" className="leading-[55px]">
              {`Уровень ${level.level}`}
            </Poster>
          </View>
        </View>
        <HeroStats>
          <HeroStat value={level.holds} label={pluralize(level.holds, SET_FORMS, { withCount: false })} />
          <HeroStat value={`${level.seconds} с`} label="удержание" />
          {/* «на четвереньках» в плакатную цифру не влезает: мельче и в две строки */}
          <HeroStat
            value={pose === 'ALL_FOURS' ? 'на четве\u00adреньках' : POSE_LABEL[pose]}
            wrap={pose === 'ALL_FOURS'}
            label="поза"
          />
        </HeroStats>
        {level.level < VACUUM_MAX_LEVEL && (
          <View className="gap-2">
            <SegmentBar total={VACUUM_SUCCESS_DAYS} done={days} />
            <Text size="xs" className="opacity-85">
              {days} из {VACUUM_SUCCESS_DAYS} успешных дней до уровня {level.level + 1}
            </Text>
          </View>
        )}
      </HeroCard>
    </View>
  );
};
