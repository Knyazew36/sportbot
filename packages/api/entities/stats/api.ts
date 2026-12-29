import {
  keepPreviousData,
  queryOptions,
  useInfiniteQuery,
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import { useEffect } from 'react'

import type {
  CalendarMark,
  ExportPeriod,
  StatsControllerProgressListParams,
  StatsDayResponseDto,
  StatsExportResponseDto,
  StatsMuscleLoadResponseDto,
  StatsPointResponseDto,
  StatsProgressItemResponseDto,
  StatsProgressResponseDto,
  StatsRecordResponseDto,
  StatsSessionResponseDto,
  StatsSummaryResponseDto,
} from '../../generated/model'
import {
  statsControllerAttendance,
  statsControllerBodyWeight,
  statsControllerCalendar,
  statsControllerDay,
  statsControllerExport,
  statsControllerMuscleLoad,
  statsControllerProgress,
  statsControllerProgressList,
  statsControllerRecords,
  statsControllerSendExport,
  statsControllerSessions,
  statsControllerSummary,
  statsControllerTonnage,
} from '../../generated/stats/stats'

export type StatsSummary = StatsSummaryResponseDto
export type StatsPoint = StatsPointResponseDto
export type StatsMuscleLoad = StatsMuscleLoadResponseDto
export type StatsProgressItem = StatsProgressItemResponseDto
/** supersetPoints — отдельная серия графика; есть только в расчёте на телефоне, сервер её не отдаёт */
export type StatsProgress = StatsProgressResponseDto & { supersetPoints?: StatsProgressResponseDto['points'] }
export type StatsSession = StatsSessionResponseDto & { superset?: boolean }
export type StatsRecord = StatsRecordResponseDto
export type StatsDay = StatsDayResponseDto
export type StatsMark = CalendarMark
export type StatsExport = StatsExportResponseDto
export type StatsExportPeriod = ExportPeriod

/** Фильтры списка прогресса: период в днях, мышца, «растут / стоят», поиск, сколько первых */
export type ProgressListParams = Pick<
  StatsControllerProgressListParams,
  'days' | 'filter_muscle' | 'filter_status' | 'search' | 'limit'
>

const SESSIONS_PAGE = 20

// userId — статистика друга: бэк сам проверяет дружбу и прячет то, что другу не видно (business-tz, 10.1)
export const statsKeys = {
  all: ['stats'] as const,
  summary: (userId?: number) => ['stats', 'summary', userId ?? null] as const,
  attendance: (weeks: number, userId?: number) => ['stats', 'attendance', weeks, userId ?? null] as const,
  tonnage: (weeks: number, userId?: number) => ['stats', 'tonnage', weeks, userId ?? null] as const,
  progressList: (params: ProgressListParams, userId?: number) =>
    ['stats', 'progress-list', params, userId ?? null] as const,
  progress: (exerciseId: number, days: number, userId?: number) =>
    ['stats', 'progress', exerciseId, days, userId ?? null] as const,
  sessions: (exerciseId: number, userId?: number) => ['stats', 'sessions', exerciseId, userId ?? null] as const,
  records: (limit: number | null, days: number | null, userId?: number) =>
    ['stats', 'records', limit, days, userId ?? null] as const,
  bodyWeight: (days: number) => ['stats', 'body-weight', days] as const,
  muscleLoad: (weeks: number, userId?: number) => ['stats', 'muscle-load', weeks, userId ?? null] as const,
  calendar: (month: string, userId?: number) => ['stats', 'calendar', month, userId ?? null] as const,
  day: (date: string, userId?: number) => ['stats', 'day', date, userId ?? null] as const,
  export: (period: StatsExportPeriod) => ['stats', 'export', period] as const,
}

const withUser = (userId?: number) => (userId ? { userId } : undefined)

export const useStatsSummary = (userId?: number) =>
  useQuery({
    queryKey: statsKeys.summary(userId),
    queryFn: () => statsControllerSummary(withUser(userId)),
  })

/** Посещаемость по неделям, % */
export const useAttendanceWeeks = (weeks: number, userId?: number) =>
  useQuery({
    queryKey: statsKeys.attendance(weeks, userId),
    queryFn: () => statsControllerAttendance({ weeks, ...withUser(userId) }),
    placeholderData: keepPreviousData,
  })

export const tonnageWeeksQuery = (weeks: number, userId?: number) =>
  queryOptions({
    queryKey: statsKeys.tonnage(weeks, userId),
    queryFn: () => statsControllerTonnage({ weeks, ...withUser(userId) }),
    placeholderData: keepPreviousData,
  })

/** Тоннаж (вес × повторы) по неделям, кг */
export const useTonnageWeeks = (weeks: number, userId?: number) => useQuery(tonnageWeeksQuery(weeks, userId))

export const progressListQuery = (params: ProgressListParams, userId?: number) =>
  queryOptions({
    queryKey: statsKeys.progressList(params, userId),
    queryFn: () => statsControllerProgressList({ ...params, ...withUser(userId) }),
    placeholderData: keepPreviousData,
  })

/** Прогресс по упражнениям за период: лучший подход, рост, «стоит» / «не делали» */
export const useProgressList = (params: ProgressListParams, userId?: number) =>
  useQuery(progressListQuery(params, userId))

/** Прогресс упражнения за период: шапка, точки и расчётный 1ПМ (у упражнений с весом) */
export const useProgress = (exerciseId: number, days: number, userId?: number) =>
  useQuery({
    queryKey: statsKeys.progress(exerciseId, days, userId),
    queryFn: () => statsControllerProgress(exerciseId, { days, add_e1rm: true, ...withUser(userId) }),
    placeholderData: keepPreviousData,
  })

/** История тренировок с упражнением, новые сверху, порциями */
export const useProgressSessions = (exerciseId: number, userId?: number) =>
  useInfiniteQuery({
    queryKey: statsKeys.sessions(exerciseId, userId),
    queryFn: ({ pageParam }) =>
      statsControllerSessions(exerciseId, { page: pageParam, limit: SESSIONS_PAGE, ...withUser(userId) }),
    initialPageParam: 1,
    getNextPageParam: last => (last.meta?.hasNextPage ? last.meta.page + 1 : undefined),
  })

export const recordsQuery = ({ limit, days }: { limit?: number; days?: number }, userId?: number) =>
  queryOptions({
    queryKey: statsKeys.records(limit ?? null, days ?? null, userId),
    queryFn: () => statsControllerRecords({ ...(limit && { limit }), ...(days && { days }), ...withUser(userId) }),
    placeholderData: keepPreviousData,
  })

/** Личные рекорды, новые сверху; без limit — все, без days — за всё время */
export const useRecords = (params: { limit?: number; days?: number }, userId?: number) =>
  useQuery(recordsQuery(params, userId))

/** Вес тела — только свой: другу он не виден */
export const useBodyWeightStats = (days: number) =>
  useQuery({
    queryKey: statsKeys.bodyWeight(days),
    queryFn: () => statsControllerBodyWeight({ days }),
    placeholderData: keepPreviousData,
  })

/** Подходов в неделю на мышцу, в среднем за последние weeks недель; «забыто» — ноль за весь срок */
export const useMuscleLoad = (weeks: number, userId?: number) =>
  useQuery({
    queryKey: statsKeys.muscleLoad(weeks, userId),
    queryFn: () => statsControllerMuscleLoad({ weeks, ...withUser(userId) }),
    placeholderData: keepPreviousData,
  })

/** Отметки дней месяца; month — «2026-10» */
export const useCalendar = (month: string, userId?: number) =>
  useQuery({
    queryKey: statsKeys.calendar(month, userId),
    queryFn: () => statsControllerCalendar({ month, ...withUser(userId) }),
    placeholderData: keepPreviousData,
  })

const calendarQuery = (month: string, userId?: number) => ({
  queryKey: statsKeys.calendar(month, userId),
  queryFn: () => statsControllerCalendar({ month, ...withUser(userId) }),
})

/** Отметки дней сразу из нескольких месяцев: неделя может задеть два */
export const useCalendarMonths = (months: string[]) =>
  useQueries({
    queries: months.map(month => calendarQuery(month)),
    combine: results => ({
      marks: new Map(results.flatMap(r => r.data ?? []).map(d => [d.date, d.mark] as const)),
      isPending: results.some(r => r.isPending),
    }),
  })

/** Детали дня: комплекс, упражнения, подходы и как можно исправить отметку */
const dayQuery = (date: string, userId?: number) => ({
  queryKey: statsKeys.day(date, userId),
  queryFn: () => statsControllerDay({ date, ...withUser(userId) }),
})

export const useStatsDay = (date: string | null, userId?: number) =>
  useQuery({
    ...dayQuery(date ?? '', userId),
    enabled: date != null,
  })

/** Детали дней заранее, в фоне: по тапу шторка открывается уже с тренировками */
export const usePrefetchStatsDays = (dates: string[]) => {
  const queryClient = useQueryClient()
  const key = dates.join(',')
  useEffect(() => {
    for (const date of key.split(',').filter(Boolean)) void queryClient.prefetchQuery(dayQuery(date))
  }, [key, queryClient])
}

/**
 * Выгрузка тренировок текстом для нейросети. Запрашивается заранее, а не по кнопке: копирование
 * в буфер должно идти прямо в обработчике нажатия, после ожидания браузер его не разрешит
 */
export const useStatsExport = (period: StatsExportPeriod) =>
  useQuery({
    queryKey: statsKeys.export(period),
    queryFn: () => statsControllerExport({ period }),
    // Каждый заход — свежие данные: после тренировки или правки плана старый файл вводит в заблуждение
    staleTime: 0,
    gcTime: 0,
  })

/** Та же выгрузка файлом в чат с ботом */
export const useSendStatsExport = () =>
  useMutation({
    mutationFn: (period: StatsExportPeriod) => statsControllerSendExport({ period }),
    meta: { successMessage: 'Файл отправлен в чат' },
  })
