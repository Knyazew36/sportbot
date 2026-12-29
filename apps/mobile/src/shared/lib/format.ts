import { differenceInCalendarDays, format, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale/ru';

// Даты и имена для интерфейса — порт shared/lib/format.ts
export const NO_DATA = '—';

const toDate = (value: string | Date) => (typeof value === 'string' ? parseISO(value) : value);

export const formatDate = (value: string | Date | null | undefined, pattern = 'd MMM yyyy') =>
  value ? format(toDate(value), pattern, { locale: ru }) : NO_DATA;

export const formatDateTime = (value: string | Date | null | undefined) => formatDate(value, 'd MMM yyyy, HH:mm');

/** Ближайшая дата тренировки относительно сегодня: «завтра, пт» или «пн, 4 января» */
export const formatUpcoming = (date: string, today: string) =>
  differenceInCalendarDays(parseISO(date), parseISO(today)) === 1
    ? `завтра, ${formatDate(date, 'EEEEEE')}`
    : formatDate(date, 'EEEEEE, d MMMM');

type Named = { name?: string | null; lastName?: string | null; email?: string | null };

/** Имя человека для интерфейса: «Имя Фамилия», иначе email, иначе заглушка */
export const displayName = (person: Named | null | undefined, fallback = 'Без имени') =>
  [person?.name, person?.lastName].filter(Boolean).join(' ') || person?.email || fallback;

export const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
