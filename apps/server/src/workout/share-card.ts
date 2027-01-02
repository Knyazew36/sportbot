import { Resvg } from '@resvg/resvg-js';
import * as path from 'path';

import { supersetRuns } from '@/program/superset';

/** Квадрат: в Telegram картинка показывается крупнее, чем вытянутая вверх. */
const W = 1280;
const H = 1280;

/** Фирменные шрифты: системных на сервере нет, а Arial ломает всю карточку. */
const FONT_DIR = path.resolve(process.cwd(), 'assets/fonts');
const FONT_FILES = [
  'Oswald-Bold.ttf',
  'GolosText-Regular.ttf',
  'GolosText-SemiBold.ttf',
].map((file) => path.join(FONT_DIR, file));

const RESVG_FONTS = {
  fontFiles: FONT_FILES,
  loadSystemFonts: false,
  defaultFontFamily: 'Golos Text',
};

/** Палитры — как в Mini App: синяя по умолчанию, розовая у тех, кто выбрал женский пол. */
const PALETTES = {
  classic: {
    paper: '#fff8f1',
    ink: '#0a0a0a',
    accent: '#006eff',
  },
  rose: {
    paper: '#fff5f8',
    ink: '#1f0a14',
    accent: '#d6246e',
  },
} as const;

export type SharePalette = keyof typeof PALETTES;

type Colors = (typeof PALETTES)[SharePalette];

export interface ShareCardExercise {
  name: string;
  /** Подходов записано; 0 — засчитано без записи */
  sets: number;
  /** Лучший подход коротко: «65 × 6», «1:30», «× 15» */
  best: string | null;
  /** Номер суперсета в комплексе; null — одиночное */
  superset: number | null;
}

export interface ShareCardImage {
  complexName: string;
  /** Дата тренировки, «21.10.2026» */
  date: string;
  minutes: number;
  sets: number;
  tonnage: number;
  exercisesDone: number;
  exercises: ShareCardExercise[];
  palette: SharePalette;
}

/** Поле от края кадра — 5% ширины: мессенджер скругляет углы картинки. */
const M = 64;
const RIGHT = W - M;
const INNER_W = W - 2 * M;
/** Цвет текста и знака на акцентной шапке */
const ON_ACCENT = '#ffffff';
const HEAD_PAD = 56;
const BRAND_H = 56;
const HEAD_GAP = 20;
const STATS_H = 208;
const STATS_GAP = 32;
const LIST_BOTTOM = H - 40;
/** Ниже этой высоты название и подходы в две строки не помещаются */
const ROW_MIN_H = 100;
/** Длинная тренировка: строка упражнения в одну линию, чтобы в кадр влезало больше */
const DENSE_ROW_MIN_H = 66;
const MORE_H = 48;

const esc = (value: string): string =>
  value.replace(/[<>&"']/g, (char) => `&#${char.charCodeAt(0)};`);

const plural = (n: number, one: string, few: string, many: string) => {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
};

const thousands = (n: number) => n.toLocaleString('ru-RU').replace(/\s/g, ' ');

// ── Текст ───────────────────────────────────────────────────────────────────

interface TextStyle {
  size: number;
  family?: 'Golos Text' | 'Oswald';
  weight?: 400 | 600 | 700;
  fill: string;
  opacity?: number;
  anchor?: 'start' | 'end';
}

/** markup — уже экранированное содержимое. */
const textTag = (
  x: number,
  y: number,
  markup: string,
  {
    size,
    family = 'Golos Text',
    weight = 400,
    fill,
    opacity = 1,
    anchor = 'start',
  }: TextStyle,
): string =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${family}" font-weight="${weight}" font-size="${size}" fill="${fill}" fill-opacity="${opacity}">${markup}</text>`;

/** Настоящая ширина строки: по числу знаков широкие названия вылезали бы за поле. */
const widthOf = (markup: string, style: Omit<TextStyle, 'fill'>): number =>
  new Resvg(
    `<svg xmlns="http://www.w3.org/2000/svg" width="4000" height="400">${textTag(10, 200, markup, { ...style, fill: '#000', anchor: 'start' })}</svg>`,
    { font: RESVG_FONTS },
  ).getBBox()?.width ?? 0;

/** Строка не шире max: лишнее — под многоточие. */
const fitText = (
  value: string,
  max: number,
  style: Omit<TextStyle, 'fill'>,
): string => {
  if (widthOf(esc(value), style) <= max) return value;
  const chars = Array.from(value);
  let low = 0;
  let high = chars.length;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    const candidate = `${chars.slice(0, mid).join('').trimEnd()}…`;
    if (widthOf(esc(candidate), style) <= max) low = mid;
    else high = mid - 1;
  }
  return `${chars.slice(0, low).join('').trimEnd()}…`;
};

/** Название тренировки — до двух строк по словам, не влезло — многоточие во второй. */
const wrapTitle = (
  value: string,
  max: number,
  style: Omit<TextStyle, 'fill'>,
): string[] => {
  const words = value.trim().split(/\s+/);
  let first = words[0];
  let next = 1;
  while (
    next < words.length &&
    widthOf(esc(`${first} ${words[next]}`), style) <= max
  )
    first = `${first} ${words[next++]}`;
  const rest = words.slice(next).join(' ');
  return [first, ...(rest ? [rest] : [])].map((line) =>
    fitText(line, max, style),
  );
};

// ── Шапка ───────────────────────────────────────────────────────────────────

/**
 * Название тренировки крупно: сначала мельчим, чтобы осталось одной строкой, и только совсем
 * длинное переносим на две — каждая лишняя строка отнимает место у списка.
 */
const titleOf = (value: string): { lines: string[]; size: number } => {
  const text = value.trim().toUpperCase();
  const style = (size: number) => ({
    size,
    family: 'Oswald' as const,
    weight: 700 as const,
  });
  const full = widthOf(esc(text), style(160));
  if (full <= INNER_W) return { lines: [text], size: 160 };
  const size = Math.floor((160 * INNER_W) / full);
  if (size >= 112) return { lines: [text], size };
  return { lines: wrapTitle(text, INNER_W, style(96)), size: 96 };
};

/** Знак из packages/brand/logo/mark.svg; задний треугольник цвета шапки отрезает белый. */
const mark = (x: number, y: number, size: number, c: Colors): string =>
  `<g transform="translate(${x} ${y}) scale(${size / 240}) translate(-136 -136)">` +
  `<path d="M205 172L361 264L205 356Z" fill="${c.accent}"/>` +
  `<path d="M189 156L345 248L189 340Z" fill="${ON_ACCENT}"/>` +
  `</g>`;

const header = (
  card: ShareCardImage,
  c: Colors,
): { markup: string; height: number } => {
  const { lines, size } = titleOf(card.complexName);
  const lineH = Math.round(size * 1.15);
  const titleTop = HEAD_PAD + BRAND_H + HEAD_GAP;
  const height = titleTop + lines.length * lineH + HEAD_PAD;
  const brandStyle = { size: 32, weight: 600 as const };
  const brandW = widthOf('Спортбот', brandStyle);
  const markup =
    `<rect width="${W}" height="${height}" fill="${c.accent}"/>` +
    textTag(M, 96, esc(`${card.date} · засчитана`), {
      size: 32,
      fill: ON_ACCENT,
      opacity: 0.8,
    }) +
    mark(RIGHT - brandW - 4 - BRAND_H, HEAD_PAD, BRAND_H, c) +
    textTag(RIGHT, 96, 'Спортбот', {
      ...brandStyle,
      fill: ON_ACCENT,
      anchor: 'end',
    }) +
    lines
      .map((line, i) =>
        textTag(
          M,
          titleTop + i * lineH + Math.round(size * 1.027),
          esc(line),
          { size, family: 'Oswald', weight: 700, fill: ON_ACCENT },
        ),
      )
      .join('');
  return { markup, height };
};

// ── Цифры ───────────────────────────────────────────────────────────────────

interface Stat {
  value: string;
  label: string;
}

/** Ключевые числа, главное — первым: поднятые килограммы впечатляют сильнее всего. */
const statsOf = (card: ShareCardImage): Stat[] => {
  const hours = Math.floor(card.minutes / 60);
  const minutes = card.minutes % 60;
  const time: Stat = {
    value: [
      ...(hours ? [`${hours} ч`] : []),
      ...(minutes || !hours ? [`${minutes} мин`] : []),
    ].join(' '),
    label: 'время',
  };
  const exercises: Stat = {
    value: String(card.exercisesDone),
    label: plural(card.exercisesDone, 'упражнение', 'упражнения', 'упражнений'),
  };
  if (card.tonnage > 0)
    return [
      { value: `${thousands(card.tonnage)} кг`, label: 'поднято' },
      time,
      exercises,
    ];
  // Без веса на месте килограммов — подходы; засчитано без записи — «0 подходов» только мешает
  const sets: Stat = {
    value: String(card.sets),
    label: plural(card.sets, 'подход', 'подхода', 'подходов'),
  };
  return [time, ...(card.sets > 0 ? [sets] : []), exercises];
};

const statsRow = (stats: Stat[], y: number, c: Colors): string => {
  const w = (INNER_W - STATS_GAP * (stats.length - 1)) / stats.length;
  const style = (size: number) => ({
    size,
    family: 'Oswald' as const,
    weight: 700 as const,
  });
  return stats
    .map((stat, i) => {
      const x = M + i * (w + STATS_GAP);
      const width = widthOf(esc(stat.value), style(80));
      const size = width > w ? Math.floor((80 * w) / width) : 80;
      return (
        textTag(x, y + 120, esc(stat.value), { ...style(size), fill: c.ink }) +
        textTag(x, y + 165, esc(stat.label), {
          size: 30,
          fill: c.ink,
          opacity: 0.55,
        })
      );
    })
    .join('');
};

// ── Список упражнений ───────────────────────────────────────────────────────

interface Row extends ShareCardExercise {
  /** Сделано в паре с соседом: из суперсета одно — уже не группа */
  grouped: boolean;
}

const rowsOf = (exercises: ShareCardExercise[]): Row[] =>
  supersetRuns(exercises).flatMap((block) =>
    block.items.map((item) => ({
      ...item,
      grouped: block.superset !== null && block.items.length > 1,
    })),
  );

const BEST_MAX = 480;
const NUMBER_W = 40;
const ROW_GAP = 28;

/** middle — середина строки по высоте без черты сверху. */
const exerciseRow = (
  row: Row,
  index: number,
  middle: number,
  dense: boolean,
  c: Colors,
): string => {
  const meta = [
    row.sets
      ? `${row.sets} ${plural(row.sets, 'подход', 'подхода', 'подходов')}`
      : 'без записи',
    ...(row.grouped ? ['суперсет'] : []),
  ].join(' · ');
  const style = (size: number) => ({
    size,
    family: 'Oswald' as const,
    weight: 700 as const,
  });
  // Длинный лучший подход («на сторону») сначала мельчим: обрезанный вес хуже мелкого
  const full = row.best ? widthOf(esc(row.best), style(56)) : 0;
  const bestStyle = style(
    full > BEST_MAX ? Math.max(40, Math.floor((56 * BEST_MAX) / full)) : 56,
  );
  const best = row.best ? fitText(row.best, BEST_MAX, bestStyle) : '';
  const bestW = best ? widthOf(esc(best), bestStyle) + ROW_GAP : 0;
  const x = M + NUMBER_W + ROW_GAP;
  const nameStyle = { size: 38 };
  const metaStyle = { size: 28 };
  const metaW = dense ? widthOf(esc(meta), metaStyle) + 20 : 0;
  const name = fitText(row.name, RIGHT - x - bestW - metaW, nameStyle);
  const nameY = dense ? middle + 13 : middle - 4;
  return (
    textTag(M, middle + 22, String(index + 1), {
      ...style(48),
      fill: c.accent,
    }) +
    textTag(x, nameY, esc(name), { ...nameStyle, fill: c.ink }) +
    textTag(
      dense ? x + widthOf(esc(name), nameStyle) + 20 : x,
      dense ? nameY : middle + 35,
      esc(meta),
      { ...metaStyle, fill: c.ink, opacity: 0.55 },
    ) +
    (best
      ? textTag(RIGHT, middle + 25, esc(best), {
          ...bestStyle,
          fill: c.ink,
          anchor: 'end',
        })
      : '')
  );
};

/** Строки делят высоту поровну; не влезают в две линии — в одну, не влезают и так — «и ещё N». */
const exerciseList = (rows: Row[], y: number, c: Colors): string => {
  const space = LIST_BOTTOM - y;
  const dense = rows.length * ROW_MIN_H > space;
  const fits = Math.floor(space / DENSE_ROW_MIN_H);
  const count =
    rows.length <= fits
      ? rows.length
      : Math.floor((space - MORE_H) / DENSE_ROW_MIN_H);
  const more = rows.length - count;
  const rowH = (space - (more ? MORE_H : 0)) / (count || 1);
  const parts = rows.slice(0, count).map((row, i) => {
    const top = y + i * rowH;
    // Первая черта жирная — отделяет список от цифр
    const line = i ? 2 : 6;
    return (
      `<rect x="${M}" y="${top}" width="${INNER_W}" height="${line}" fill="${c.ink}" fill-opacity="${i ? 0.12 : 1}"/>` +
      exerciseRow(row, i, top + (rowH + line) / 2, dense, c)
    );
  });
  if (more)
    parts.push(
      textTag(RIGHT, LIST_BOTTOM - 10, `и ещё ${more}`, {
        size: 30,
        fill: c.ink,
        opacity: 0.55,
        anchor: 'end',
      }),
    );
  return parts.join('');
};

/**
 * Карточка результата для пересылки — «протокол»: акцентная шапка с названием, ряд ключевых
 * чисел и пронумерованный список сделанного с лучшим подходом. Без имени и серии: картинку
 * постят как есть. SVG собирается кодом, PNG рисует resvg.
 */
export function renderShareCard(card: ShareCardImage): Buffer {
  const c = PALETTES[card.palette];
  const head = header(card, c);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="${c.paper}"/>
${head.markup}
${statsRow(statsOf(card), head.height, c)}
${exerciseList(rowsOf(card.exercises), head.height + STATS_H, c)}
</svg>`;

  return new Resvg(svg, {
    fitTo: { mode: 'width', value: W },
    font: RESVG_FONTS,
  })
    .render()
    .asPng();
}
