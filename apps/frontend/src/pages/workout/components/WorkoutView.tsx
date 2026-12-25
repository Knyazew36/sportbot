import type { Workout } from '@sportbot/api/entities/workout'

import { useEffect } from 'react'

import { Screen } from '@/shared/ui/kit/Screen'
import { Stamp } from '@/shared/ui/kit/Stamp'
import { EditSetSheet } from '@/widgets/workout/EditSetSheet'

import { useLeaveGuard } from '../model/use-leave-guard'
import { useWorkoutFlow } from '../model/use-workout-flow'

import { ElapsedInline } from './ElapsedInline'
import { EmptyWorkout } from './EmptyWorkout'
import { ExerciseScreen } from './ExerciseScreen'
import { FinishConfirm } from './FinishConfirm'
import { FinishPending } from './FinishPending'
import { LeaveDialog } from './LeaveDialog'
import { RoundEntrySheet } from './RoundEntrySheet'
import { SetEntrySheet } from './SetEntrySheet'
import { SupersetScreen } from './SupersetScreen'
import { ViewingFooter } from './ViewingFooter'
import { WorkoutActions } from './WorkoutActions'
import { WorkoutFocus } from './WorkoutFocus'
import { WorkoutHeader } from './WorkoutHeader'

// Экран идущей тренировки (frontend-tz, 8): спокойный экран упражнения, а подход и отдых — на весь экран поверх него
export const WorkoutView = ({ workout: saved }: { workout: Workout }) => {
  const flow = useWorkoutFlow(saved)
  const { workout, active, doneCount, items, online } = flow
  // Завершение уже отправлено или упражнений нет — удерживать не на чем
  useLeaveGuard(active && !flow.finishing ? active.onBack : null)
  // Другое упражнение читают с начала
  const shownId = active ? (active.preview?.id ?? active.item.id) : null
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [shownId])

  // Завершение в очереди: тренировки для человека уже нет, ждём сервер или уходим на «Сегодня»
  if (flow.finishing) return <FinishPending />

  if (!active)
    return (
      <EmptyWorkout
        title={workout.complexName}
        online={online}
        onDiscard={flow.onDiscard}
      />
    )

  const { item, superset, block, preview } = active
  const { settings } = workout

  return (
    <div className='flex flex-1 flex-col'>
      <Screen
        // Внутри суперсета экран не пересоздаётся: лента карточек и её прокрутка живут, пока идёт суперсет
        key={preview ? `v${preview.id}` : superset ? `s${superset.superset}` : item.id}
        header={
          <WorkoutHeader
            title={workout.complexName}
            elapsed={<ElapsedInline startedAt={workout.startedAt} />}
            items={items}
            shownId={preview?.id ?? item.id}
            workingId={item.id}
            onPick={active.pickLane}
            onFinish={flow.openLeave}
          />
        }
        footer={
          preview ? (
            <ViewingFooter
              working={block.map(e => e.name).join(' + ')}
              restLeft={active.restRunning ? active.timer.left : null}
              onStart={active.goToPreview}
              onBack={active.closePreview}
            />
          ) : (
            <WorkoutActions
              planDone={active.planDone}
              next={active.forward}
              nextPending={flow.finishPending}
              // Отдых идёт сам после подхода; кнопка — запустить его заново, если он не идёт
              restSeconds={settings.showRestTimer && block.some(e => e.sets.length) ? settings.restSeconds : null}
              round={superset ? (superset.done ? null : superset.number) : undefined}
              onRecordRound={active.recordRound}
              onStartSet={active.startSet}
              restLeft={active.restRunning && active.restHidden ? active.timer.left : null}
              warmupLeft={active.warmupMinutes && active.warmupHidden ? active.warmupTimer.left : null}
              onWarmupOpen={active.openWarmup}
              onRest={active.restNow}
              onRestOpen={active.openRest}
              onNext={active.onNext}
            />
          )
        }
        className='px-gutter gap-6'
      >
        {preview ? (
          // Суперсет смотрят целиком: участники друг под другом
          active.previewBlock.map(member => (
            <ExerciseScreen
              key={member.id}
              item={member}
              onEdit={flow.setEditing}
              viewing
            />
          ))
        ) : superset ? (
          <SupersetScreen
            round={superset}
            onEdit={flow.setEditing}
            onAddSet={active.addSetFor}
          />
        ) : (
          <ExerciseScreen
            item={item}
            onEdit={flow.setEditing}
            onAdd={active.addSet}
          />
        )}
      </Screen>
      <WorkoutFocus
        flow={active}
        startedAt={workout.startedAt}
      />
      <SetEntrySheet
        open={active.entryOpen}
        onClose={active.closeEntry}
        item={active.entryItem}
        timing={active.setTiming}
        askReserve={settings.askReserve}
        onSubmitStart={active.pickEntryItem}
        onSaved={active.onSaved}
      />
      <RoundEntrySheet
        open={active.roundOpen}
        round={superset}
        timing={active.setTiming}
        onClose={active.closeRound}
        onSaved={active.onRoundSaved}
      />
      <FinishConfirm
        open={flow.confirmingFinish}
        unfinished={flow.unfinished}
        onClose={flow.closeFinishConfirm}
        onConfirm={flow.onFinish}
      />
      <LeaveDialog
        open={flow.leaving}
        doneCount={doneCount}
        total={items.length}
        unfinished={flow.unfinished}
        setRunning={active.stopwatch.running}
        online={online}
        onClose={flow.closeLeave}
        onMinimize={flow.onMinimize}
        onFinish={flow.onFinish}
        onDiscard={flow.onDiscard}
      />
      <Stamp text={flow.stamp} />
      <EditSetSheet
        editing={flow.editing}
        onClose={() => flow.setEditing(null)}
      />
    </div>
  )
}
