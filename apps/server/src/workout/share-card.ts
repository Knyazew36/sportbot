import { Resvg } from '@resvg/resvg-js';
import * as path from 'path';

import { supersetLetter, supersetRuns } from '@/program/superset';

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
    sheet: '#fffdf9',
    ink: '#0a0a0a',
    accent: '#006eff',
  },
  rose: {
    paper: '#fff5f8',
    sheet: '#fffafc',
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
const PANEL_W = W - 2 * M;
const PAD = 40;
const GAP = 24;
const TILE_GAP = 16;
const CHIP_H = 64;
const LIST_HEAD = 72;
const LIST_BOTTOM_PAD = 28;
const ROW_H = 92;
/** Длинная тренировка: строка упражнения в одну линию, чтобы в кадр влезало больше */
const DENSE_ROW_H = 68;
/** Заголовок суперсета и поля его плитки сверх самих строк */
const SUPERSET_HEAD = 56;
const SUPERSET_EXTRA = SUPERSET_HEAD + 8 + 16;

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

/** markup — уже экранированное содержимое: внутри бывают tspan с единицами. */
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

/** Настоящая ширина строки: по числу знаков широкие названия вылезали бы за плитку. */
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

// ── Цифры ───────────────────────────────────────────────────────────────────

interface Stat {
  /** Число с единицами: единицы мельче, как Unit в Mini App */
  parts: { value: string; unit?: string }[];
  label: string;
}

/** Ключевые числа, главное — первым: поднятые килограммы впечатляют сильнее всего, без веса — время. */
const statsOf = (card: ShareCardImage): Stat[] => {
  const hours = Math.floor(card.minutes / 60);
  const minutes = card.minutes % 60;
  const time: Stat = {
    parts: [
      ...(hours ? [{ value: String(hours), unit: 'ч' }] : []),
      ...(minutes || !hours ? [{ value: String(minutes), unit: 'мин' }] : []),
    ],
    label: 'время',
  };
  const sets: Stat = {
    parts: [{ value: String(card.sets) }],
    label: plural(card.sets, 'подход', 'подхода', 'подходов'),
  };
  const exercises: Stat = {
    parts: [{ value: String(card.exercisesDone) }],
    label: plural(card.exercisesDone, 'упражнение', 'упражнения', 'упражнений'),
  };
  const tonnage: Stat = {
    parts: [{ value: thousands(card.tonnage), unit: 'кг' }],
    label: 'поднято',
  };
  // Засчитано без записи подходов — «0 подходов» на карточке только мешает
  return [
    ...(card.tonnage > 0 ? [tonnage] : []),
    time,
    ...(card.sets > 0 ? [sets] : []),
    exercises,
  ];
};

const statMarkup = (stat: Stat, size: number): string =>
  stat.parts
    .map(
      (part, i) =>
        `<tspan${i ? ` dx="${size * 0.2}"` : ''}>${esc(part.value)}</tspan>` +
        (part.unit
          ? `<tspan dx="${size * 0.08}" font-family="Golos Text" font-weight="400" font-size="${size * 0.4}" fill-opacity="0.65">${part.unit}</tspan>`
          : ''),
    )
    .join('');

const statTile = (
  stat: Stat,
  box: { x: number; y: number; w: number; h: number },
  base: number,
  fill: string,
  opacity: number,
  color: string,
): string => {
  const inner = box.w - 48;
  const style = (size: number) => ({
    size,
    family: 'Oswald' as const,
    weight: 700 as const,
  });
  const width = widthOf(statMarkup(stat, base), style(base));
  const size = width > inner ? Math.floor((base * inner) / width) : base;
  // Число и подпись — одним блоком по центру плитки по высоте
  const top = box.y + (box.h - (size + 46)) / 2;
  return (
    `<rect x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}" rx="36" fill="${fill}" fill-opacity="${opacity}"/>` +
    textTag(box.x + 24, top + size * 0.93, statMarkup(stat, size), {
      ...style(size),
      fill: color,
    }) +
    textTag(box.x + 24, top + size + 42, esc(stat.label), {
      size: 32,
      fill: color,
      opacity: 0.7,
    })
  );
};

/**
 * Плитки чисел: в ряд, а у короткой тренировки (roomy) — сеткой 2×2, чтобы кадр не пустовал.
 * Три показателя в сетке — главный во всю ширину, два под ним.
 */
const statsGrid = (
  stats: Stat[],
  y: number,
  tileH: number,
  roomy: boolean,
  c: Colors,
): string => {
  const x = M + PAD;
  const width = PANEL_W - 2 * PAD;
  const rows = !roomy
    ? [stats]
    : stats.length === 3
      ? [stats.slice(0, 1), stats.slice(1)]
      : [stats.slice(0, 2), stats.slice(2)];
  return rows
    .map((row, r) => {
      const w = (width - TILE_GAP * (row.length - 1)) / row.length;
      return row
        .map((stat, i) => {
          const main = r === 0 && i === 0;
          return statTile(
            stat,
            {
              x: x + i * (w + TILE_GAP),
              y: y + r * (tileH + TILE_GAP),
              w,
              h: tileH,
            },
            roomy ? 108 : 80,
            main ? c.accent : c.paper,
            main ? 1 : 0.1,
            c.paper,
          );
        })
        .join('');
    })
    .join('');
};

// ── Список упражнений ───────────────────────────────────────────────────────

type Block = ReturnType<typeof supersetRuns<ShareCardExercise>>[number];

/** Сколько блоков и строк влезает в высоту: пустой заголовок суперсета не рисуем. */
const fitRows = (blocks: Block[], height: number, rowH: number) => {
  const shown: Block[] = [];
  let used = 0;
  let count = 0;
  for (const block of blocks) {
    const extra =
      block.superset !== null && block.items.length > 1 ? SUPERSET_EXTRA : 0;
    const fits = Math.min(
      block.items.length,
      Math.floor((height - used - extra) / rowH),
    );
    if (fits <= 0) break;
    shown.push({
      // Из суперсета сделано одно — оно уже не группа
      superset: extra ? block.superset : null,
      items: block.items.slice(0, fits),
    });
    used += extra + fits * rowH;
    count += fits;
    if (fits < block.items.length) break;
  }
  return { shown, used, count };
};

const BEST_MAX = 480;

const exerciseRow = (
  e: ShareCardExercise,
  x: number,
  right: number,
  y: number,
  height: number,
  dense: boolean,
  c: Colors,
): string => {
  const meta = e.sets
    ? `${e.sets} ${plural(e.sets, 'подход', 'подхода', 'подходов')}`
    : 'без записи';
  const style = (size: number) => ({
    size,
    family: 'Oswald' as const,
    weight: 700 as const,
  });
  // Длинный лучший подход («на сторону») сначала мельчим: обрезанный вес хуже мелкого
  const full = e.best ? widthOf(esc(e.best), style(52)) : 0;
  const bestStyle = style(
    full > BEST_MAX ? Math.max(40, Math.floor((52 * BEST_MAX) / full)) : 52,
  );
  const best = e.best ? fitText(e.best, BEST_MAX, bestStyle) : '';
  const bestW = best ? widthOf(esc(best), bestStyle) + 32 : 0;
  const nameStyle = { size: 38 };
  const metaStyle = { size: 30 };
  const metaW = dense ? widthOf(esc(meta), metaStyle) + 20 : 0;
  const name = fitText(e.name, right - x - bestW - metaW, nameStyle);
  const top = y + (height - (dense ? DENSE_ROW_H : ROW_H)) / 2;
  const nameY = top + (dense ? 47 : 44);
  return (
    textTag(x, nameY, esc(name), { ...nameStyle, fill: c.ink }) +
    textTag(
      dense ? x + widthOf(esc(name), nameStyle) + 20 : x,
      dense ? nameY : top + 80,
      esc(meta),
      { ...metaStyle, fill: c.ink, opacity: 0.55 },
    ) +
    (best
      ? textTag(right, top + (dense ? 53 : 66), esc(best), {
          ...bestStyle,
          fill: c.ink,
          anchor: 'end',
        })
      : '')
  );
};

const exerciseList = (
  blocks: Block[],
  y: number,
  rowH: number,
  dense: boolean,
  c: Colors,
): string => {
  const left = M + PAD;
  const right = W - M - PAD;
  const parts: string[] = [];
  let top = y;
  // Черта нужна только между соседними одиночными: у суперсета своя плитка
  let divider = false;
  for (const block of blocks) {
    if (block.superset === null) {
      for (const e of block.items) {
        if (divider)
          parts.push(
            `<rect x="${left}" y="${top}" width="${right - left}" height="2" fill="${c.ink}" fill-opacity="0.08"/>`,
          );
        parts.push(exerciseRow(e, left, right, top, rowH, dense, c));
        top += rowH;
        divider = true;
      }
      continue;
    }
    const height = SUPERSET_HEAD + block.items.length * rowH + 8;
    parts.push(
      `<rect x="${left - 20}" y="${top + 8}" width="${right - left + 40}" height="${height}" rx="36" fill="${c.ink}" fill-opacity="0.05"/>`,
      textTag(
        left + 4,
        top + 54,
        esc(`Суперсет ${supersetLetter(block.superset)}`),
        { size: 30, weight: 600, fill: c.ink, opacity: 0.6 },
      ),
    );
    block.items.forEach((e, i) => {
      parts.push(
        exerciseRow(
          e,
          left + 4,
          right - 4,
          top + 8 + SUPERSET_HEAD + i * rowH,
          rowH,
          dense,
          c,
        ),
      );
    });
    top += height + 16;
    divider = false;
  }
  return parts.join('');
};

/** Знак из packages/brand/logo/mark.svg; на чернильной плитке треугольник цвета бумаги, как фавиконка в тёмной теме. */
const mark = (x: number, y: number, size: number, c: Colors): string =>
  `<g transform="translate(${x} ${y}) scale(${size / 240}) translate(-136 -136)">` +
  `<path d="M205 172L361 264L205 356Z" fill="${c.accent}"/>` +
  `<path d="M189 156L345 248L189 340Z" fill="${c.paper}"/>` +
  `</g>`;

/**
 * Карточка результата для пересылки — мягкая система Mini App: чернильная плитка «засчитано»
 * с названием и ключевыми числами, под ней плитка «что сделано». Без имени и серии: картинку
 * постят как есть. SVG собирается кодом, PNG рисует resvg.
 */
export function renderShareCard(card: ShareCardImage): Buffer {
  const c = PALETTES[card.palette];
  const stats = statsOf(card);
  const blocks = supersetRuns(card.exercises);

  const titleStyle = { size: 72, weight: 600 as const };
  const title = wrapTitle(card.complexName, PANEL_W - 2 * PAD, titleStyle);
  const titleLine = 84;
  // Всё, что в верхней плитке выше чисел
  const headH = PAD + CHIP_H + 32 + title.length * titleLine + 32;

  const measure = (tileRows: number, tileH: number, baseRowH: number) => {
    const statsH = tileRows * tileH + (tileRows - 1) * TILE_GAP;
    const heroH = headH + statsH + PAD;
    const listY = M + heroH + GAP;
    const space = H - M - listY - PAD - LIST_HEAD - LIST_BOTTOM_PAD;
    return { heroH, listY, space, ...fitRows(blocks, space, baseRowH) };
  };

  const total = card.exercises.length;
  // Два числа сеткой 2×2 не разложить — они остаются в ряд
  const roomy = stats.length > 2 && measure(2, 180, ROW_H).count === total;
  const dense = !roomy && measure(1, 168, ROW_H).count < total;
  const tileRows = roomy ? 2 : 1;
  const baseRowH = dense ? DENSE_ROW_H : ROW_H;
  const baseTileH = roomy ? 180 : dense ? 148 : 168;
  const base = measure(tileRows, baseTileH, baseRowH);
  // Свободное место короткой тренировки раздаём плиткам чисел и строкам, а не оставляем дырой снизу
  const tileExtra =
    base.count === total
      ? Math.floor(Math.min((base.space - base.used) / tileRows, 72))
      : 0;
  const tileH = baseTileH + tileExtra;
  const { heroH, listY, space, shown, used, count } = measure(
    tileRows,
    tileH,
    baseRowH,
  );
  const rowH =
    baseRowH + Math.floor(Math.min((space - used) / (count || 1), 20));
  const more = total - count;

  const chipStyle = { size: 32, weight: 600 as const };
  const chipText = 'Тренировка засчитана';
  const chipW = widthOf(chipText, chipStyle) + 56;
  const brandStyle = { size: 32, weight: 600 as const };
  const brandW = widthOf('Спортбот', brandStyle);
  const chipY = M + PAD;
  const right = W - M - PAD;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="${c.paper}"/>
<rect x="${M}" y="${M}" width="${PANEL_W}" height="${heroH}" rx="56" fill="${c.ink}"/>
<rect x="${M + PAD}" y="${chipY}" width="${chipW}" height="${CHIP_H}" rx="${CHIP_H / 2}" fill="${c.paper}" fill-opacity="0.15"/>
${textTag(M + PAD + 28, chipY + 43, chipText, { ...chipStyle, fill: c.paper })}
${textTag(M + PAD + chipW + 24, chipY + 43, esc(card.date), { size: 32, fill: c.paper, opacity: 0.65 })}
${mark(right - brandW - 60, chipY + 9, 56, c)}
${textTag(right, chipY + 43, 'Спортбот', { ...brandStyle, fill: c.paper, opacity: 0.7, anchor: 'end' })}
${title.map((line, i) => textTag(M + PAD, chipY + CHIP_H + 32 + 68 + i * titleLine, esc(line), { ...titleStyle, fill: c.paper })).join('')}
${statsGrid(stats, M + headH, tileH, roomy, c)}
<rect x="${M}" y="${listY}" width="${PANEL_W}" height="${H - M - listY}" rx="56" fill="${c.sheet}"/>
${textTag(M + PAD, listY + PAD + 36, 'Что сделано', { size: 40, weight: 600, fill: c.ink })}
${more > 0 ? textTag(right, listY + PAD + 36, `и ещё ${more}`, { size: 32, fill: c.ink, opacity: 0.55, anchor: 'end' }) : ''}
${exerciseList(shown, listY + PAD + LIST_HEAD, rowH, dense, c)}
</svg>`;

  return new Resvg(svg, {
    fitTo: { mode: 'width', value: W },
    font: RESVG_FONTS,
  })
    .render()
    .asPng();
}
