import { LOOKBACK_DAYS } from './constants';
import type { HeartSamples } from './types';

export type HealthReport = {
  available: boolean;
  access: boolean;
  enabled: boolean;
  /** null — без разрешения замеры не прочитать */
  samples: HeartSamples | null;
  /** Завершённые тренировки за период */
  workouts: number;
  /** Из них с пригодным для чтения временем */
  timed: number;
  /** Из них с пульсом */
  linked: number;
  failure: string | null;
};

const SOURCE_NAMES: Record<string, string> = {
  'com.sec.android.app.shealth': 'Samsung Health',
  'com.google.android.apps.fitness': 'Google Fit',
  'com.xiaomi.wearable': 'Mi Fitness',
  'com.huami.watch.hmwatchmanager': 'Zepp',
  'com.garmin.android.apps.connectmobile': 'Garmin Connect',
  'fi.polar.polarflow': 'Polar Flow',
  'com.fitbit.FitbitMobile': 'Fitbit',
};

/** Одна причина, по которой пульса нет или он есть не везде, — самая ранняя в цепочке */
const hintOf = (r: HealthReport): string | null => {
  if (!r.available) return 'Health Connect на телефоне недоступен — поставьте или обновите его.';
  if (!r.access)
    return 'Нет разрешения на пульс. Выключите и снова включите переключатель или разрешите доступ в Health Connect.';
  if (!r.enabled) return 'Переключатель «Пульс с часов» выключен — включите его, чтобы пульс попал в тренировки.';
  if (r.failure) return `Health Connect вернул ошибку: ${r.failure}`;
  if (!r.samples?.count)
    return `Ни одно приложение не передало пульс в Health Connect за ${LOOKBACK_DAYS} дней. Включите передачу в приложении часов и откройте его, чтобы оно забрало замеры с часов.`;
  if (!r.workouts) return `За ${LOOKBACK_DAYS} дней нет завершённых тренировок.`;
  if (!r.timed)
    return 'У тренировок нет подходящего времени: они короче минуты (добавлены задним числом) или длиннее 6 часов.';
  if (!r.linked)
    return 'Замеры есть, но ни один не попал во время тренировок. Включайте на часах запись тренировки и синхронизируйте ещё раз после того, как часы передадут данные.';
  if (r.linked < r.workouts)
    return 'У остальных тренировок нет замеров за их время или само время не годится (меньше минуты, больше 6 часов).';
  return null;
};

export const describeHealthReport = (r: HealthReport): { lines: string[]; hint: string | null } => {
  const sources = r.samples?.sources.map((s) => SOURCE_NAMES[s] ?? s).join(', ');
  return {
    lines: [
      `Health Connect: ${r.available ? 'доступен' : 'недоступен'}`,
      `Разрешение на пульс: ${r.access ? 'есть' : 'нет'}`,
      ...(r.samples
        ? [`Замеров пульса за ${LOOKBACK_DAYS} дней: ${r.samples.count}${sources ? ` (${sources})` : ''}`]
        : []),
      `Тренировок с пульсом: ${r.linked} из ${r.workouts}`,
    ],
    hint: hintOf(r),
  };
};
