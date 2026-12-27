// Данные концепта — выдуманный день одного человека. Запросов тут нет: страница показывает раскладку, а не логику

export type DayState = 'training' | 'progress' | 'done' | 'rest'

export const DAY_STATES: { value: DayState; label: string }[] = [
  { value: 'training', label: 'Тренировка' },
  { value: 'progress', label: 'Идёт' },
  { value: 'done', label: 'Засчитано' },
  { value: 'rest', label: 'Отдых' },
]

export const HEADLINE: Record<DayState, string> = {
  training: 'Сегодня тренировка',
  progress: 'Тренировка идёт',
  done: 'Сегодня засчитано',
  rest: 'Сегодня отдых',
}

export type WeekMark = 'done' | 'missed' | 'plan' | 'rest'

export type WeekDay = { letter: string; date: number; mark: WeekMark; isToday?: boolean }

// Сегодняшний день в состоянии «засчитано» закрывается — остальные дни недели одинаковые
export const weekFor = (state: DayState): WeekDay[] => [
  { letter: 'Пн', date: 21, mark: 'done' },
  { letter: 'Вт', date: 22, mark: 'rest' },
  { letter: 'Ср', date: 23, mark: 'done' },
  { letter: 'Чт', date: 24, mark: 'rest' },
  { letter: 'Пт', date: 25, mark: 'missed' },
  state === 'rest'
    ? { letter: 'Сб', date: 26, mark: 'rest', isToday: true }
    : { letter: 'Сб', date: 26, mark: state === 'done' ? 'done' : 'plan', isToday: true },
  { letter: 'Вс', date: 27, mark: state === 'rest' ? 'plan' : 'rest' },
]

export const STREAK_DAYS = 12

export const COMPLEX = {
  name: 'Грудь и трицепс',
  muscles: 'Грудь, трицепс, передние дельты',
  queue: '2-я из 3 в очереди',
  exercises: 6,
  sets: 22,
  minutes: 55,
}

export type ConceptExercise = { name: string; plan: string; last: string }

export const EXERCISES: ConceptExercise[] = [
  { name: 'Жим лёжа', plan: '4 × 8', last: '80 кг в прошлый раз' },
  { name: 'Жим гантелей под углом', plan: '4 × 10', last: '28 кг в прошлый раз' },
  { name: 'Сведения в кроссовере', plan: '3 × 12', last: '20 кг в прошлый раз' },
  { name: 'Отжимания на брусьях', plan: '4 × 10', last: 'со своим весом' },
  { name: 'Французский жим', plan: '4 × 10', last: '30 кг в прошлый раз' },
  { name: 'Разгибания на блоке', plan: '3 × 15', last: '25 кг в прошлый раз' },
]

// Сколько упражнений закрыто в состоянии «идёт»: следующее за ними — текущее
export const PROGRESS_DONE = 2
export const PROGRESS_SET = 'подход 3 из 4'
export const PROGRESS_START_SECONDS = 24 * 60 + 10

export const RESULT = [
  { value: '58', unit: 'мин', label: 'длилась' },
  { value: '22', unit: '', label: 'подхода' },
  { value: '6 240', unit: 'кг', label: 'поднято' },
]

export const RECORD = 'Рекорд: жим лёжа 85 кг'

export const NEXT_UP = { day: 'Завтра', name: 'Спина и бицепс', meta: '5 упражнений, около 50 минут' }

export const FORGOTTEN = { muscle: 'Ноги', days: 9 }

export const FRIENDS = { names: ['Миша Орлов', 'Аня Ким', 'Дима Лис'], text: 'Миша и ещё двое уже потренировались' }
