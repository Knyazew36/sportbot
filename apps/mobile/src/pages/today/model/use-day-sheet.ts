import { useState } from 'react';

// Дата остаётся и после закрытия, чтобы шторка не опустела на анимации
export const useDaySheet = () => {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState<string | null>(null);

  const openDay = (next: string) => {
    setDate(next);
    setOpen(true);
  };

  return { open, setOpen, date, openDay };
};
