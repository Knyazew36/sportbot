// Шаги мастера первого запуска — порт pages/onboarding/model/steps.ts
type Step = { lead: string; title: string };

export const STEPS: readonly Step[] = [
  {
    lead: 'кто тренируется —',
    title: 'Пол',
  },
  {
    lead: 'когда тренируемся —',
    title: 'Дни',
  },
  {
    lead: 'о тренировках —',
    title: 'Напоминать?',
  },
  {
    lead: 'во сколько писать —',
    title: 'Время',
  },
];

export const SCREEN = { gender: 0, days: 1, remind: 2, times: 3 } as const;

export const ALL_SCREENS: readonly number[] = Object.values(SCREEN);
/** Без аккаунта бота нет — спрашивать про напоминания и время нечего */
export const GUEST_SCREENS: readonly number[] = [SCREEN.gender, SCREEN.days];

// Серверные шаги 1..3: дни, напоминания со временем, конец настройки (своего экрана у него нет). Экран пола спрашивает только приложение,
// а «Напоминать?» и «Время» на сервере один шаг — продолжаем с вопроса
const SCREEN_BY_SERVER_STEP = [SCREEN.days, SCREEN.remind, SCREEN.remind];

export const resumeStep = (serverStep: number) => SCREEN_BY_SERVER_STEP[Math.min(Math.max(serverStep, 1), 3) - 1]!;

// Кнопка «Дальше» вне формы шага — шаг отдаёт сабмит наружу
export type StepHandle = { submit: () => void };
