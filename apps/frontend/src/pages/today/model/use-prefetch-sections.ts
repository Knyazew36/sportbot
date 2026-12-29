import { catalogExercisesQuery, musclesQuery } from '@sportbot/api/entities/catalog'
import { limitationsQuery } from '@sportbot/api/entities/limitation'
import { linkStateQuery } from '@sportbot/api/entities/link'
import { profileQuery } from '@sportbot/api/entities/profile'
import { programQuery, programsQuery, templatesQuery } from '@sportbot/api/entities/program'
import { friendsQuery } from '@sportbot/api/entities/social'
import { progressListQuery, recordsQuery, tonnageWeeksQuery } from '@sportbot/api/entities/stats'
import { useQueryClient } from '@tanstack/react-query'

import { useEffect } from 'react'

import { DEFAULT_PERIOD, PERIOD_WEEKS, periodDays, RECORDS_LAST } from '@/widgets/stats/periods'

/**
 * Главная загрузилась — заранее берём то, что разделы нижнего меню показывают при открытии:
 * переход на них идёт без скелетонов. Параметры должны совпадать с теми, что у разделов по умолчанию,
 * иначе ключ другой и запрос уйдёт повторно
 */
export const usePrefetchSections = (ready: boolean) => {
  const client = useQueryClient()

  useEffect(() => {
    if (!ready) return
    const days = periodDays(DEFAULT_PERIOD)

    // Программы: список, активная целиком и лента каталога
    void client.fetchQuery(programsQuery()).then(
      list => {
        const active = list.find(p => p.active)
        if (active) void client.prefetchQuery(programQuery(active.id))
      },
      () => undefined,
    )
    void client.prefetchQuery(templatesQuery({ tagIds: [], search: '', source: 'templates' }))
    void client.prefetchQuery(templatesQuery({ tagIds: [], search: '', source: 'users' }))
    // Без своих программ на экране лента «Подобрать» — у неё ключ без фильтров
    void client.prefetchQuery(templatesQuery())
    // Справочник
    void client.prefetchQuery(musclesQuery())
    void client.prefetchInfiniteQuery(catalogExercisesQuery({}))
    // Статистика, вкладка «Прогресс»
    void client.prefetchQuery(progressListQuery({ days }))
    void client.prefetchQuery(tonnageWeeksQuery(PERIOD_WEEKS[DEFAULT_PERIOD] * 2))
    void client.prefetchQuery(recordsQuery({ limit: RECORDS_LAST, days }))
    // Профиль
    void client.prefetchQuery(profileQuery())
    void client.prefetchQuery(friendsQuery())
    void client.prefetchQuery(limitationsQuery())
    void client.prefetchQuery(linkStateQuery())
  }, [client, ready])
}
