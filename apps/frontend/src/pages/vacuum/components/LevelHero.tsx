import { pluralize } from '@front-cmdt/utils/pluralize'

import {
  successDays,
  VACUUM_MAX_LEVEL,
  VACUUM_SUCCESS_DAYS,
  type VacuumLevel,
  type VacuumPose,
  type VacuumSession,
} from '@sportbot/api/entities/vacuum'
import { SET_FORMS } from '@/shared/lib/plural-forms'
import { HeroCard, HeroStat, HeroStats } from '@/shared/ui/kit/HeroCard'
import { SegmentBar } from '@/shared/ui/kit/SegmentBar'
import { Poster, Text } from '@/shared/ui/kit/Typography'
import { POSE_LABEL } from '@/widgets/vacuum/labels'

type LevelHeroProps = { level: VacuumLevel; pose: VacuumPose; suggested: boolean; history: VacuumSession[] }

// Выбранный уровень крупно: цель и сколько успешных дней осталось до следующего
export const LevelHero = ({ level, pose, suggested, history }: LevelHeroProps) => {
  const days = Math.min(VACUUM_SUCCESS_DAYS, successDays(history, pose, level.level))

  return (
    <div className='px-gutter'>
      <HeroCard
        tone='plan'
        className='gap-4'
      >
        <div className='flex flex-col gap-1'>
          <Text
            size='sm'
            className='opacity-85'
          >
            {suggested ? 'Предложенный уровень' : 'Выбранный уровень'}
          </Text>
          <Poster
            as='h2'
            size='2xl'
          >
            Уровень {level.level}
          </Poster>
        </div>
        <HeroStats>
          <HeroStat
            value={level.holds}
            label={pluralize(level.holds, SET_FORMS, { withCount: false })}
          />
          <HeroStat
            value={`${level.seconds} с`}
            label='удержание'
          />
          <HeroStat
            // «на четвереньках» в плакатную цифру не влезает: мельче и в две строки
            value={
              pose === 'ALL_FOURS' ? (
                <span className='block text-[16px] leading-[1.1] whitespace-normal'>на четве&shy;реньках</span>
              ) : (
                POSE_LABEL[pose]
              )
            }
            label='поза'
          />
        </HeroStats>
        {level.level < VACUUM_MAX_LEVEL && (
          <div className='flex flex-col gap-2'>
            <SegmentBar
              total={VACUUM_SUCCESS_DAYS}
              done={days}
              className='h-1.5 gap-1 [&>span]:h-1.5'
            />
            <Text
              size='xs'
              className='opacity-85'
            >
              {days} из {VACUUM_SUCCESS_DAYS} успешных дней до уровня {level.level + 1}
            </Text>
          </div>
        )}
      </HeroCard>
    </div>
  )
}
