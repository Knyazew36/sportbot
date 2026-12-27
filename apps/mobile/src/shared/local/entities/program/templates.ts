import { asc } from 'drizzle-orm'

import { useLocalDb } from '@/shared/db'
import { templates } from '@/shared/db/schema'

import { useLocalMutation } from '../../local-mutation'
import { useLocalQuery } from '../../local-query'
import { takeTemplate } from './write-template'

/** Шаблоны из базы телефона — каталог гостя */
export const useLocalTemplates = () =>
  useLocalQuery({
    key: ['program', 'templates'],
    read: (db) => db.select().from(templates).orderBy(asc(templates.position), asc(templates.id)).all(),
    fallback: () => Promise.resolve([]),
  })

export const useTakeLocalTemplate = () => {
  const db = useLocalDb()
  return useLocalMutation({
    mutationFn: async (templateId: number) => {
      if (!db) throw new Error('База на телефоне ещё открывается — повторите через секунду')
      return takeTemplate(db, templateId)
    },
    meta: { successMessage: 'Программа добавлена' },
  })
}
