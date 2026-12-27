import { pluralize } from '@front-cmdt/utils/pluralize'
import { ArrowRightIcon, LayoutListIcon } from 'lucide-react'
import { Navigate } from 'react-router'

import { type Cooldown } from '@sportbot/api/entities/workout'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { HeroCard } from '@/shared/ui/kit/HeroCard'
import { KeyLink } from '@/shared/ui/kit/KeyButton'
import { Rise } from '@/shared/ui/kit/Reveal'
import { Screen, StickyFooter } from '@/shared/ui/kit/Screen'
import { SoftLink } from '@/shared/ui/kit/SoftButton'
import { Poster, Text } from '@/shared/ui/kit/Typography'

import { StretchMuscles } from './StretchMuscles'

export const OfferView = ({ cooldown }: { cooldown: Cooldown }) => {
  const summary = buildPath(ROUTES.WORKOUT_SUMMARY, { workoutId: cooldown.workoutId })
  const count = cooldown.main.length + cooldown.optional.length
  // Растяжек под эти мышцы нет — предлагать нечего, сразу итог
  if (!count)
    return (
      <Navigate
        to={summary}
        replace
      />
    )

  return (
    <Screen
      footer={
        <StickyFooter className='flex flex-col items-stretch gap-2'>
          {/* Сразу к первой растяжке: обзор списка здесь был бы вторым предложением подряд */}
          <KeyLink flat
            to={`${buildPath(ROUTES.COOLDOWN, { workoutId: cooldown.workoutId })}?start=1`}
            replace
            tone='blue'
            icon={ArrowRightIcon}
          >
            Начать заминку
          </KeyLink>
          <SoftLink
            to={summary}
            replace
            size='lg'
          >
            Пропустить
          </SoftLink>
        </StickyFooter>
      }
      className='gap-6 pt-4'
    >
      <Rise className='px-gutter'>
        <HeroCard tone='calm'>
          <div className='flex flex-col gap-2'>
            <Text
              size='sm'
              tone='muted'
            >
              Тренировка засчитана, теперь
            </Text>
            <Poster
              as='h1'
              size='4xl'
              tone='primary'
              className='normal-case'
            >
              Заминка
            </Poster>
            <Text
              size='lg'
              className='font-medium'
            >
              ~{cooldown.minutes} мин, {pluralize(count, ['растяжка', 'растяжки', 'растяжек'])}
            </Text>
          </div>
        </HeroCard>
      </Rise>

      <StretchMuscles stretches={cooldown.main} />

      {/* «Начать» ведёт сразу к первой растяжке, а выбор комплекса — на обзоре */}
      <Rise className='px-gutter'>
        <SoftLink
          to={buildPath(ROUTES.COOLDOWN, { workoutId: cooldown.workoutId })}
          replace
          variant='tonal'
          size='lg'
          className='w-full'
        >
          <LayoutListIcon aria-hidden />
          Выбрать готовый комплекс
        </SoftLink>
      </Rise>
    </Screen>
  )
}

// Сразу после «Завершить» (frontend-tz, 9): один вопрос — растянуться сейчас или к итогу
