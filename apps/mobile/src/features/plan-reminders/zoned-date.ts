/** Насколько часы пояса впереди UTC в этот момент, мс */
const offsetAt = (timeZone: string, at: number): number => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(at));
  const get = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  const wall = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour') % 24, get('minute'));
  return wall - Math.floor(at / 60_000) * 60_000;
};

/** Момент, когда в поясе пользователя наступит 'HH:mm' дня 'YYYY-MM-DD' */
export const zonedDate = (day: string, time: string, timeZone: string): Date => {
  const wall = Date.parse(`${day}T${time}:00Z`);
  const guess = wall - offsetAt(timeZone, wall);
  // Второй проход — на случай перевода часов между догадкой и ответом
  return new Date(wall - offsetAt(timeZone, guess));
};
