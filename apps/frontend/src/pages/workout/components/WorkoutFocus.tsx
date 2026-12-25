import { nextSetText } from '@sportbot/api/entities/workout'
import { isTimed } from '@sportbot/api/lib/measure'
import { LiveWorkoutBar } from '@/widgets/miniapp/LiveWorkoutBar'

import type { ActiveWorkout } from '../model/use-workout-flow'
import { FocusRest } from './FocusRest'
import { FocusRound } from './FocusRound'
import { FocusSet } from './FocusSet'
import { FocusWarmup } from './FocusWarmup'

type WorkoutFocusProps = {
  flow: ActiveWorkout
  startedAt: string
}

// Поверх экрана упражнения — то, что идёт сейчас: разминка, круг суперсета, подход или отдых.
// Ничего не идёт или фокус свёрнут — живая плашка напоминает, что тренировка продолжается
export const WorkoutFocus = ({ flow, startedAt }: WorkoutFocusProps) => {
  const { item, entryItem, superset } = flow

  if (flow.warmupMinutes && !flow.warmupHidden)
    return (
      <FocusWarmup
        timer={flow.warmupTimer}
        onClose={flow.hideWarmup}
      />
    )

  if (flow.inRound && superset)
    return (
      <FocusRound
        stopwatch={flow.stopwatch}
        round={superset}
        startedAt={startedAt}
        burstKey={flow.burstKey || undefined}
        onFinish={flow.finishRound}
        onRestart={flow.stopwatch.start}
        onCancel={flow.cancelSet}
      />
    )

  if (flow.stopwatch.running)
    return (
      <FocusSet
        stopwatch={flow.stopwatch}
        title={flow.focusTitle}
        startedAt={startedAt}
        setNumber={flow.setNumber}
        plannedSets={entryItem.plannedSets}
        target={
          isTimed(entryItem.measure)
            ? { min: entryItem.repsMin, max: entryItem.repsMax, measure: entryItem.measure }
            : undefined
        }
        onTarget={flow.targetReached}
        onDone={flow.finishSet}
        onCancel={flow.cancelSet}
      />
    )

  if (flow.restOpen)
    return (
      <FocusRest
        timer={flow.timer}
        title={superset ? `Суперсет ${superset.letter}` : flow.focusTitle}
        startedAt={startedAt}
        nextSet={flow.setNumber}
        plannedSets={item.plannedSets}
        round={
          superset && !superset.done
            ? { letter: superset.letter, number: superset.number, rounds: superset.rounds }
            : null
        }
        // Блины меняют во время отдыха — цель подхода нужна здесь, а не после «К подходу»
        nextText={superset ? null : nextSetText(item)}
        onToSet={flow.startSet}
        onClose={flow.hideRest}
        planDone={flow.planDone}
        next={flow.forward}
        onNext={flow.nextFromRest}
      />
    )

  return <LiveWorkoutBar onReturn={flow.returnToFocus} />
}
