import type { SharedWorkout } from '@sportbot/api/entities/workout'
import { formatDate } from '@/shared/lib/format'
import { MedalArt } from '@/shared/ui/kit/Art'
import { HeroCard } from '@/shared/ui/kit/HeroCard'
import { Rise } from '@/shared/ui/kit/Reveal'
import { Poster, Text, Title } from '@/shared/ui/kit/Typography'

const duration = (minutes: number) =>
  minutes >= 60 ? `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}` : `${minutes} мин`

// Шапка результата: чья тренировка, когда, сколько длилась, серия на медали
export const ResultHero = ({ workout }: { workout: SharedWorkout }) => (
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
          {workout.isOwn ? 'Твоя тренировка' : workout.authorName}
        </Text>
        <Title
          as='h1'
          size='3xl'
        >
          {workout.complexName}
        </Title>
        <Text
          size='sm'
          tone='muted'
        >
          {formatDate(workout.date, 'd MMMM yyyy')}
        </Text>
      </div>
      <div className='flex items-end justify-between gap-4'>
        <div className='flex flex-col gap-1'>
          <Text
            size='xs'
            tone='muted'
          >
            Время
          </Text>
          <Poster
            size='5xl'
            numeric
            className='normal-case'
          >
            {duration(workout.minutes)}
          </Poster>
        </div>
        <div className='relative w-[min(118px,30vw)] shrink-0'>
          <MedalArt />
          <Poster
            as='span'
            size='2xl'
            tone='primary'
            className='absolute inset-x-0 top-[50%] text-center'
          >
            {workout.currentStreak}
          </Poster>
        </div>
      </div>
    </HeroCard>
  </Rise>
)
