import { eq } from 'drizzle-orm'

import type { LocalDb } from '@/shared/db'
import { templates } from '@/shared/db/schema'

import { readProgram } from './read-program'
import { addComplex, addComplexExercises, createProgram, updateComplex, updateComplexExercise } from './write-program'

/**
 * Копия шаблона гостем — теми же правками, что в редакторе: очередь уже умеет их отправлять, и после
 * входа копия переедет в аккаунт без доработки сервера. Связи с шаблоном и кардио у такой копии нет
 */
export const takeTemplate = (db: LocalDb, templateId: number): number => {
  const template = db.select().from(templates).where(eq(templates.id, templateId)).get()
  if (!template) throw new Error('Шаблон не найден.')

  const programId = createProgram(db, template.name)
  const complexesNow = () => readProgram(db, programId)!.complexes

  for (const source of [...template.complexes].sort((a, b) => a.position - b.position)) {
    addComplex(db, programId, source.name)
    const complexId = complexesNow().at(-1)!.id
    if (source.warmupMinutes !== null) updateComplex(db, complexId, { warmupMinutes: source.warmupMinutes })

    const items = [...source.exercises].sort((a, b) => a.position - b.position)
    // Суперсет добавляется одной правкой: поодиночке группа из одного тут же распалась бы
    for (let from = 0; from < items.length; ) {
      const { superset } = items[from]!
      let to = from + 1
      while (superset !== null && items[to]?.superset === superset) to++
      addComplexExercises(db, complexId, {
        exerciseIds: items.slice(from, to).map((item) => item.exerciseId),
        newSuperset: to - from > 1,
      })
      from = to
    }

    const added = complexesNow().at(-1)!.exercises
    for (const item of items) {
      const own = added.find((e) => e.exerciseId === item.exerciseId)
      if (own) updateComplexExercise(db, own.id, { sets: item.sets, repsMin: item.repsMin, repsMax: item.repsMax })
    }
  }

  return programId
}
