import { lastSetText, lastText, type WorkoutItem } from '@sportbot/api/entities/workout'
import { isTimed, rangeText } from '@sportbot/api/lib/measure'
import { TARGET_REASON } from '@sportbot/api/lib/strength'
import { useIsOnline } from '@/shared/api'
import { formatDate } from '@/shared/lib/format'

import { exerciseNow } from './exercise-now'

/** Общее для вариантов экрана упражнения: что делать в следующем подходе, прошлый раз и статус */
export const useExerciseView = (item: WorkoutItem) => {
  const online = useIsOnline()
  const { done, number, planDone, target, hint } = exerciseNow(item)
  const last = lastText(item.last, item.measure, item.weightMode)

  // Главное число: цель, иначе тот же подход прошлого раза, иначе диапазон плана
  const now = target
    ? { text: lastSetText(target, item.measure, item.weightMode), note: TARGET_REASON[target.kind] }
    : hint
      ? { text: lastSetText(hint, item.measure, item.weightMode), note: 'как в прошлый раз' }
      : {
          // У времени единица уже в тексте («30–60 с»), повторам её дописываем: голое «5» не читается
          text: `${rangeText(item.measure, item.repsMin, item.repsMax)}${isTimed(item.measure) ? '' : ' раз'}`,
          note: 'по плану',
        }

  return {
    online,
    done,
    number,
    planDone,
    now,
    /** Расчётная цель: по ней открывается «Почему такая цель». null — на экране прошлый раз или план */
    target,
    /** Сделанное сегодня одной строкой — вместо цели, когда план выполнен */
    today: lastText({ sets: item.sets }, item.measure, item.weightMode),
    last: last && item.last ? { text: last, date: formatDate(item.last.date, 'd MMMM') } : null,
    // «Сделано» — когда план выполнен: после первого подхода из четырёх оно врёт
    status:
      [planDone ? 'Сделано' : item.replaced ? 'Замена на сегодня' : null, item.draft && 'не проверено']
        .filter(Boolean)
        .join(' · ') || null,
  }
}

export type ExerciseView = ReturnType<typeof useExerciseView>
