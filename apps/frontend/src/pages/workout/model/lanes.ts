import {
  supersetCharge,
  supersetLetter,
  toBlocks,
  weightChangeOf,
  type WorkoutItem,
} from '@sportbot/api/entities/workout'

/** Дорожки тренировки: упражнение с номером или суперсет с буквой */
export const toLanes = (items: WorkoutItem[], shownId: number, workingId: number) => {
  let number = 0
  return toBlocks(items).map(block => {
    const first = block.items[0]!
    return {
      key: block.key,
      id: first.id,
      label: block.superset === null ? String(++number) : supersetLetter(block.superset),
      name: block.items.map(e => e.name).join(' + '),
      /** Подпись строки списка: мышцы упражнения; у суперсета — что это суперсет */
      meta: block.superset === null ? first.muscles : `суперсет · ${block.items.length} упр.`,
      shown: block.items.some(e => e.id === shownId),
      working: block.items.some(e => e.id === workingId),
      /** Доля сделанного, 0…1: суперсет заряжается подходами участников */
      charge: block.superset === null ? (first.done ? 1 : 0) : supersetCharge(block.items),
      sets: block.items.reduce((sum, e) => sum + e.sets.length, 0),
      planned: block.items.reduce((sum, e) => sum + e.plannedSets, 0),
      /** Цель меняет вес («прибавь вес») — видно заранее, пока упражнение не начато; у суперсета не показываем */
      weightChange: block.superset === null && !first.sets.length ? weightChangeOf(first) : null,
    }
  })
}

export type Lane = ReturnType<typeof toLanes>[number]
