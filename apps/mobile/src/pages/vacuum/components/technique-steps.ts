import { VACUUM_REST_SECONDS } from '@sportbot/api/entities/vacuum';

export const TECHNIQUE_STEPS = [
  { title: 'Полный выдох', text: 'Выдохни весь воздух из лёгких.' },
  { title: 'Втяни живот', text: 'Внутрь и немного вверх, к рёбрам.' },
  { title: 'Держи и дыши', text: 'Не задерживай дыхание: мелкие спокойные вдохи.' },
  { title: 'Расслабься', text: `Отдохни ${VACUUM_REST_SECONDS} секунд перед следующим подходом.` },
];
