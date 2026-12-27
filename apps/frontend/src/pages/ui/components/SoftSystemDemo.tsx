import { HistoryIcon, PauseIcon, ShuffleIcon, Trash2Icon } from 'lucide-react'

import { CaptionLink } from '@/shared/ui/kit/CaptionLink'
import { HeroCard, HeroChip, HeroFacts, HeroIconButton, HeroStat, HeroStats } from '@/shared/ui/kit/HeroCard'
import { IconBadge } from '@/shared/ui/kit/IconBadge'
import { KeyButton, KeyLink } from '@/shared/ui/kit/KeyButton'
import { QuestionTile } from '@/shared/ui/kit/QuestionTile'
import { Rail, RailItem } from '@/shared/ui/kit/Rail'
import { SectionHead } from '@/shared/ui/kit/SectionHead'
import { SegmentBar } from '@/shared/ui/kit/SegmentBar'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { StreakPill } from '@/shared/ui/kit/StreakPill'
import { Tile } from '@/shared/ui/kit/Tile'
import { Poster, Text, Title } from '@/shared/ui/kit/Typography'
import { WeekDots } from '@/shared/ui/kit/WeekDots'

import { DEMO_EXERCISES, DEMO_FACTS, DEMO_PROGRESS, DEMO_WEEK } from './soft-demo-data'

const noop = () => {}

// Витрина мягкой системы редизайна: все тоны и варианты рядом, чтобы сверять их без нужного состояния дня.
// contain: лента не должна распирать сетку витрины своим содержимым
export const SoftSystemDemo = () => (
  <div className='flex min-w-0 flex-col gap-4 [contain:inline-size]'>
    <HeroCard tone='plan'>
      <div className='flex items-center justify-between gap-3'>
        <HeroChip>2-я из 3 в очереди</HeroChip>
        <HeroIconButton
          icon={ShuffleIcon}
          aria-label='Другая тренировка'
        />
      </div>
      <Poster
        as='h2'
        size='3xl'
      >
        Грудь и трицепс
      </Poster>
      <HeroFacts items={DEMO_FACTS} />
      <KeyButton>Начать тренировку</KeyButton>
    </HeroCard>

    <HeroCard tone='work'>
      <div className='flex items-center justify-between gap-3'>
        <Title size='md'>Жим лёжа, подход 3 из 4</Title>
        <HeroChip>3 из 6</HeroChip>
      </div>
      <SegmentBar {...DEMO_PROGRESS.short} />
      <SegmentBar {...DEMO_PROGRESS.long} />
      <KeyButton tone='ink'>Продолжить</KeyButton>
    </HeroCard>

    <HeroCard tone='done'>
      <Poster
        as='h2'
        size='2xl'
      >
        Засчитано
      </Poster>
      <HeroStats>
        <HeroStat
          value='58'
          unit='мин'
          label='длилась'
        />
        <HeroStat
          value='22'
          label='подхода'
        />
        <HeroStat
          value='6 240'
          unit='кг'
          label='поднято'
        />
      </HeroStats>
      <SoftButton
        variant='paper'
        size='lg'
      >
        Посмотреть итог
      </SoftButton>
    </HeroCard>

    <HeroCard tone='calm'>
      <Title
        as='h2'
        size='xl'
      >
        Сегодня отдых
      </Title>
      <SoftButton size='lg'>Потренироваться сегодня</SoftButton>
    </HeroCard>

    <KeyButton>Начать тренировку</KeyButton>
    <KeyButton
      tone='ink'
      icon={HistoryIcon}
    >
      Повторить прошлую
    </KeyButton>
    <KeyLink to='/ui'>Ссылка-клавиша</KeyLink>
    <KeyButton disabled>Недоступна</KeyButton>

    <div className='flex flex-wrap items-center gap-2'>
      <SoftButton>Outline</SoftButton>
      <SoftButton variant='tonal'>Tonal</SoftButton>
      <SoftButton variant='paper'>Paper</SoftButton>
      <SoftButton variant='primary'>Primary</SoftButton>
      <SoftButton variant='danger'>
        <Trash2Icon aria-hidden />
        Удалить
      </SoftButton>
      <SoftButton
        size='icon'
        aria-label='Другая тренировка'
      >
        <ShuffleIcon aria-hidden />
      </SoftButton>
      <SoftButton disabled>Disabled</SoftButton>
      <SoftButton
        variant='primary'
        size='lg'
        className='w-full'
      >
        Крупная
      </SoftButton>
    </div>

    <Tile>
      <Text>Плитка sheet</Text>
    </Tile>
    <Tile
      tone='outline'
      onClick={noop}
    >
      <Text>Плитка outline, нажимается</Text>
    </Tile>
    <Tile
      tone='accent'
      to='/ui'
    >
      <Text>Плитка accent, переход</Text>
    </Tile>

    <WeekDots days={DEMO_WEEK} />
    <CaptionLink to='/ui'>На неделе 1 из 4</CaptionLink>

    <div className='flex items-center gap-3'>
      <StreakPill
        count={12}
        ariaLabel='Серия: 12 дней подряд'
      />
      <IconBadge icon={PauseIcon} />
    </div>

    <QuestionTile
      title='Напомнить завтра?'
      description='Пояснение под вопросом, оно необязательно.'
    >
      <SoftButton variant='primary'>Да, завтра</SoftButton>
      <SoftButton>Нет</SoftButton>
    </QuestionTile>

    <div className='-mx-gutter flex flex-col gap-3'>
      <SectionHead
        title='Что в тренировке'
        action={{ label: 'Все 6', onClick: noop }}
      />
      <Rail>
        {DEMO_EXERCISES.map(exercise => (
          <RailItem
            key={exercise.name}
            className='w-[150px]'
          >
            <Tile className='flex min-h-[148px] flex-col justify-between gap-3'>
              <Text
                as='span'
                size='sm'
                className='font-semibold'
              >
                {exercise.plan}
              </Text>
              <Title
                size='sm'
                className='line-clamp-2'
              >
                {exercise.name}
              </Title>
            </Tile>
          </RailItem>
        ))}
      </Rail>
    </div>
  </div>
)
