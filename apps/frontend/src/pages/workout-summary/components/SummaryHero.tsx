import { pluralize } from '@front-cmdt/utils/pluralize'

import { useProfile } from '@sportbot/api/entities/profile'
import { motivationFor, type WorkoutSummary } from '@sportbot/api/entities/workout'
import { FinishArt } from '@/shared/ui/kit/Art'
import { HeroCard } from '@/shared/ui/kit/HeroCard'
import { Rise } from '@/shared/ui/kit/Reveal'
import { StatTiles } from '@/shared/ui/kit/StatTiles'
import { Poster, Text } from '@/shared/ui/kit/Typography'

// Шапка итога как табло финиша: вердикт с фразой, время на финише и серия.
// Время — главное число экрана: раньше его на итоге не было вовсе
export const SummaryHero = ({ summary }: { summary: WorkoutSummary }) => {
  const profile = useProfile()
  const counted = summary.status !== 'IN_PROGRESS'

  return (
    <>
      <Rise className='px-gutter'>
        <HeroCard
          tone='calm'
          className='gap-3'
        >
          <div className='flex flex-col gap-1'>
            <Text
              size='sm'
              tone='muted'
            >
              Тренировка
            </Text>
            <Poster
              as='h1'
              size='4xl'
              tone='primary'
              className='normal-case'
            >
              {counted ? 'засчи­тана' : 'идёт'}
            </Poster>
            {/* Фраза ждёт профиль: без пола сначала мелькнула бы нейтральная и сменилась */}
            {counted && profile.data && (
              <Text
                size='md'
                tone='muted'
                className='mt-1'
              >
                {motivationFor(summary.workoutId, profile.data.gender)}
              </Text>
            )}
          </div>
          {/* Засчитана — гиря рвёт финишную ленту; пока идёт, финиша ещё не было */}
          {counted && <FinishArt className='-mx-5 w-[calc(100%+2.5rem)]' />}
        </HeroCard>
      </Rise>

      {/* Длительность — от «Начать» до «Завершить»: разминка, подходы и отдых вместе */}
      <Rise className='px-gutter'>
        <StatTiles
          items={[
            { label: 'длительность', value: summary.minutes, unit: 'мин' },
            {
              label: 'серия',
              value: summary.currentStreak,
              unit: pluralize(summary.currentStreak, ['день', 'дня', 'дней'], { withCount: false }),
            },
          ]}
        />
      </Rise>
    </>
  )
}
