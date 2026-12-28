import type { StatsProgressPointResponseDto } from '@sportbot/api/generated/model'

// Сервер отдаёт точку на каждую тренировку, а на графике день — одна точка, иначе даты на оси повторяются
const bestPerDay = (points: StatsProgressPointResponseDto[]) =>
  points.reduce<StatsProgressPointResponseDto[]>((days, p) => {
    const prev = days.at(-1)
    if (prev?.date.slice(0, 10) !== p.date.slice(0, 10)) days.push(p)
    else if (p.value > prev.value || (p.value === prev.value && p.reps > prev.reps)) days[days.length - 1] = p
    return days
  }, [])

/** Дни обеих серий на общей оси, по порядку; в дне может не быть одной из них */
export const chartDays = (points: StatsProgressPointResponseDto[], superset: StatsProgressPointResponseDto[]) => {
  const main = new Map(bestPerDay(points).map(p => [p.date.slice(0, 10), p]))
  const extra = new Map(bestPerDay(superset).map(p => [p.date.slice(0, 10), p]))
  return [...new Set([...main.keys(), ...extra.keys()])]
    .sort()
    .map(date => ({ date, main: main.get(date), superset: extra.get(date) }))
}
