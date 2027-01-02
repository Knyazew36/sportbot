import { useState } from 'react'

import { usePickComplex, useToday } from '@sportbot/api/entities/day'
import { useSportUser } from '@sportbot/api/entities/sport-user'
import { useFinishQueued } from '@sportbot/api/entities/workout'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Screen } from '@/shared/ui/kit/Screen'

import { ContextTiles } from './components/ContextTiles'
import { DayCard } from './components/day-card/DayCard'
import { DayQuestions } from './components/DayQuestions'
import { DoneActions } from './components/DoneActions'
import { DoneResults } from './components/DoneResults'
import { ExerciseRail } from './components/ExerciseRail'
import { FastingBlock } from './components/FastingBlock'
import { NextUpTile } from './components/NextUpTile'
import { OtherComplexSheet } from './components/OtherComplexSheet'
import { PermissionBanner } from './components/PermissionBanner'
import { PlanChange } from './components/PlanChange'
import { TodaySkeleton } from './components/TodaySkeleton'
import { TodayTop } from './components/TodayTop'
import { VacuumBlock } from './components/VacuumBlock'
import { VariantSwitch } from './components/VariantSwitch'
import { usePrefetchSections } from './model/use-prefetch-sections'
import { useTrainingDay } from './model/use-training-day'

// Главный экран (frontend-tz, 7): день и неделя, карточка состояния с главным действием, дальше — подсказки
const TodayPage = () => {
  const today = useToday()
  const pick = usePickComplex()
  const me = useSportUser()
  usePrefetchSections(!!today.data)
  // Три пропуска подряд — ответ на «не буду» один раз предлагает паузу
  const [suggestPause, setSuggestPause] = useState(false)
  const training = useTrainingDay(setSuggestPause)

  // Завершение ждёт сети: сервер ещё говорит «идёт», но продолжать уже нечего
  const finishQueued = useFinishQueued(today.data?.workout?.id)

  return (
    <Screen
      header={me.data && !me.data.canMessage && <PermissionBanner />}
      className='gap-6 pt-4'
    >
      <QueryScreen
        query={today}
        loading={<TodaySkeleton />}
      >
        {day => {
          const complex = day.state === 'TRAINING' ? day.complex : null
          const empty = day.state === 'NO_PROGRAM' || (day.state === 'TRAINING' && !day.complex)

          return (
            <>
              {!empty && (
                <TodayTop
                  day={day}
                  finishQueued={finishQueued}
                />
              )}
              <DayQuestions day={day} />
              <DayCard
                day={day}
                finishQueued={finishQueued}
                suggestPause={suggestPause}
                onOpenOther={training.openOther}
              />
              {complex && (
                <VariantSwitch
                  complexes={day.complexes}
                  currentId={complex.id}
                  onPick={pick.mutate}
                  disabled={pick.isPending}
                />
              )}
              {/* Без программы главная занята первым шагом — побочное не показываем */}
              {!empty && <FastingBlock />}
              {!empty && <VacuumBlock />}
              {complex && <ExerciseRail complex={complex} />}
              {day.state === 'DONE' && day.workout && <DoneResults workoutId={day.workout.id} />}
              {(day.state === 'DONE' || day.state === 'MISSED' || (day.state === 'PAUSE' && !day.pause?.expired)) && (
                <NextUpTile day={day} />
              )}
              {(complex || day.state === 'DONE' || day.state === 'REST') && <ContextTiles />}
              {day.state === 'DONE' && <DoneActions day={day} />}
              {complex && (
                <>
                  <PlanChange
                    canPick={day.complexes.length >= 2}
                    onOpenOther={training.openOther}
                    onSkip={training.skip}
                  />
                  <OtherComplexSheet
                    open={training.otherOpen}
                    onOpenChange={training.setOtherOpen}
                    programName={day.programName}
                    complexes={day.complexes}
                    currentId={complex.id}
                    onPick={pick.mutate}
                  />
                </>
              )}
            </>
          )
        }}
      </QueryScreen>
    </Screen>
  )
}

export default TodayPage
