import type { MomentKind } from './use-fasting-flow';

export const MOMENT_TEXT: Record<MomentKind, { title: string; description: string; label: string; submit: string }> = {
  start: {
    title: 'Когда начал?',
    description: 'Таймер пойдёт с этого времени — если последняя еда была раньше, чем ты открыл приложение.',
    label: 'Последняя еда',
    submit: 'Начать с этого времени',
  },
  finish: {
    title: 'Когда закончил?',
    description: 'Голодание закончится этим временем, а не текущим.',
    label: 'Первая еда',
    submit: 'Закончить этим временем',
  },
  restart: {
    title: 'Когда начал?',
    description: 'Поправь начало, если таймер запущен не вовремя. Цель пересчитается от нового времени.',
    label: 'Последняя еда',
    submit: 'Сохранить начало',
  },
};
