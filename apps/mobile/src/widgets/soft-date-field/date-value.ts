import { isValid, parse } from 'date-fns';

export type DateTimeMode = 'date' | 'time';

// Значение поля — строка в формате схем пакета api (DATE / TIME в profile/model/schemas.ts)
export const PATTERN: Record<DateTimeMode, string> = { date: 'yyyy-MM-dd', time: 'HH:mm' };

export const toDate = (value: string, mode: DateTimeMode) => {
  const date = value ? parse(value, PATTERN[mode], new Date()) : new Date();
  return isValid(date) ? date : new Date();
};
