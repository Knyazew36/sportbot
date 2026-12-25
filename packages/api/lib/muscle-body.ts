// Объёмная карта мышц: общее для веба (three.js) и мобилки (Skia) — разбор файла фигуры, ракурсы, размеры
// точек и нагрузка за тренировку. Файлы фигур пишет apps/frontend/scripts/muscle-body/generate.mjs

/** Коды мышц в порядке, в котором они записаны в файлах фигур */
export const MUSCLE_CODES: readonly string[] = [
  'chest',
  'front-delts',
  'mid-delts',
  'rear-delts',
  'traps',
  'lats',
  'lower-back',
  'biceps',
  'triceps',
  'forearms',
  'abs',
  'glutes',
  'quads',
  'hamstrings',
  'adductors',
  'calves',
]

/** Названия для мышц без нагрузки: в итоге тренировки сервер присылает только нагруженные */
export const MUSCLE_NAMES: Record<string, string> = {
  chest: 'Грудь',
  'front-delts': 'Передние дельты',
  'mid-delts': 'Средние дельты',
  'rear-delts': 'Задние дельты',
  traps: 'Трапеции',
  lats: 'Широчайшие',
  'lower-back': 'Поясница',
  biceps: 'Бицепс',
  triceps: 'Трицепс',
  forearms: 'Предплечья',
  abs: 'Пресс',
  glutes: 'Ягодицы',
  quads: 'Квадрицепс',
  hamstrings: 'Бицепс бедра',
  adductors: 'Приводящие',
  calves: 'Икры',
}

/** Ступень заливки: не было, немного, средне, много */
export type BodyLevel = 0 | 1 | 2 | 3

/** Подходы мышцы за одну тренировку — ступень. Пороги разовые, недельные здесь не годятся */
export const workoutLevel = (sets: number): BodyLevel => (sets <= 0 ? 0 : sets < 3 ? 1 : sets <= 6 ? 2 : 3)

export const WORKOUT_LEVEL_LABELS = ['не было', 'немного', 'средне', 'много'] as const

/** Мышца итога тренировки: основная в упражнении — 1 за подход, вспомогательная — 0,5 */
export type WorkoutMuscle = { code: string; name: string; sets: number }

/** Размер точки по ступени, в метрах фигуры: нагрузка читается и без цвета */
export const DOT_SIZE = [0.0056, 0.0066, 0.0087, 0.0108] as const
export const BASE_DOT_SIZE = 0.005
export const CAMERA_FOV = 28
export const OVERVIEW = { height: 0.8, distance: 3.55 }
export const CLOSE_UP = 2.4
/** Фигура открывается в три четверти: так виден объём */
export const START_ANGLE = 0.5

type View = {
  /** Поворот фигуры, с которого мышцу видно лучше всего */
  angle: number
  /** Высота, на которую смотрит камера */
  height: number
}

const BACK = Math.PI

export const MUSCLE_VIEW: Record<string, View> = {
  chest: { angle: 0, height: 1.28 },
  'front-delts': { angle: -0.4, height: 1.28 },
  'mid-delts': { angle: -1.3, height: 1.28 },
  'rear-delts': { angle: -2.6, height: 1.28 },
  traps: { angle: BACK, height: 1.28 },
  lats: { angle: BACK, height: 1.28 },
  'lower-back': { angle: BACK, height: 1.1 },
  biceps: { angle: -0.5, height: 1.22 },
  triceps: { angle: -2.5, height: 1.22 },
  forearms: { angle: -0.5, height: 1.05 },
  abs: { angle: 0, height: 1.1 },
  glutes: { angle: 2.8, height: 0.95 },
  quads: { angle: 0, height: 0.72 },
  hamstrings: { angle: BACK, height: 0.72 },
  adductors: { angle: 0, height: 0.75 },
  calves: { angle: 2.9, height: 0.42 },
}

export type BodyPoints = {
  positions: Float32Array
  normals: Float32Array
  /** Номер мышцы точки в MUSCLE_CODES; -1 — тело без мышц */
  muscle: Int8Array
}

/** Метры → Int16 в файле фигуры */
export const FIGURE_UNIT = 16000
// Точки на самой оси симметрии не удваиваем
const AXIS = 0.008

/** В файле только правая половина фигуры: левая — её отражение */
export const mirrorPoints = (points: Int16Array, normal: Int8Array, ids: Int8Array): BodyPoints => {
  const positions: number[] = []
  const normals: number[] = []
  const muscle: number[] = []
  for (let i = 0; i < ids.length; i++) {
    const [x, y, z] = [points[i * 3]! / FIGURE_UNIT, points[i * 3 + 1]! / FIGURE_UNIT, points[i * 3 + 2]! / FIGURE_UNIT]
    const [nx, ny, nz] = [normal[i * 3]! / 127, normal[i * 3 + 1]! / 127, normal[i * 3 + 2]! / 127]
    for (const side of x > AXIS ? [1, -1] : [1]) {
      positions.push(x * side, y, z)
      normals.push(nx * side, ny, nz)
      muscle.push(ids[i]!)
    }
  }
  return { positions: new Float32Array(positions), normals: new Float32Array(normals), muscle: Int8Array.from(muscle) }
}

export const formatSets = (sets: number) => sets.toString().replace('.', ',')

/** Все мышцы фигуры: нагруженные — из итога тренировки, остальные пустые */
export const workoutBodyItems = (muscles: WorkoutMuscle[]) =>
  MUSCLE_CODES.map((code) => {
    const loaded = muscles.find((m) => m.code === code)
    const sets = loaded?.sets ?? 0
    const level = workoutLevel(sets)
    return {
      code,
      name: loaded?.name ?? MUSCLE_NAMES[code]!,
      level,
      value: formatSets(sets),
      note: WORKOUT_LEVEL_LABELS[level],
    }
  })

/** «Грудь 4 · Трицепс 2,5» — от самой нагруженной */
export const musclesLine = (muscles: WorkoutMuscle[]) =>
  [...muscles]
    .sort((a, b) => b.sets - a.sets)
    .map((m) => `${m.name} ${formatSets(m.sets)}`)
    .join(' · ')
