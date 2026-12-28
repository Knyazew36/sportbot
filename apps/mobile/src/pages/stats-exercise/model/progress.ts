import type { StatsProgressPointResponseDto } from '@sportbot/api/generated/model';

export const bestPerDay = (points: StatsProgressPointResponseDto[]) =>
  points.reduce<StatsProgressPointResponseDto[]>((days, point) => {
    const previous = days.at(-1);
    if (previous?.date.slice(0, 10) !== point.date.slice(0, 10)) days.push(point);
    else if (point.value > previous.value || (point.value === previous.value && point.reps > previous.reps)) days[days.length - 1] = point;
    return days;
  }, []);

/** Дни обеих серий на общей оси, по порядку; в дне может не быть одной из них */
export const chartDays = (points: StatsProgressPointResponseDto[], superset: StatsProgressPointResponseDto[] = []) => {
  const main = new Map(bestPerDay(points).map((p) => [p.date.slice(0, 10), p]));
  const extra = new Map(bestPerDay(superset).map((p) => [p.date.slice(0, 10), p]));
  return [...new Set([...main.keys(), ...extra.keys()])].sort().map((date) => ({ date, main: main.get(date), superset: extra.get(date) }));
};
