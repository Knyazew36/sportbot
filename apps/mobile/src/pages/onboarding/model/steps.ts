// Шаги мастера первого запуска — порт pages/onboarding/model/steps.ts
type Step = { lead: string; title: string; hint?: string; guestHint?: string };

export const STEPS: readonly Step[] = [
  {
    lead: 'кто тренируется —',
    title: 'Пол',
    // hint: 'От него зависит расцветка приложения. Потом можно поменять в профиле.',
  },
  {
    lead: 'когда тренируемся —',
    title: 'Дни',
    hint: 'В эти дни бот утром предложит тренировку. Потом можно поменять в профиле.',
    guestHint: 'Это твои тренировочные дни. Потом можно поменять в профиле.',
  },
  {
    lead: 'писать ли тебе —',
    title: 'Вопросы',
    hint: 'Утром бот скажет, что по плану, вечером спросит, как прошло. Потом можно поменять в профиле.',
  },
  {
    lead: 'когда спрашивать —',
    title: 'Время',
    hint: 'Утром бот скажет, что по плану. Вечером спросит, как прошло.',
  },
  {
    lead: 'по чему занимаемся —',
    title: 'Программа',
    hint: 'Возьми готовый шаблон или собери свою. Шаблон потом можно править.',
  },
];

export const SCREEN = { gender: 0, days: 1, remind: 2, times: 3, program: 4 } as const;

export const ALL_SCREENS: readonly number[] = Object.values(SCREEN);
/** Без аккаунта бота нет — спрашивать про напоминания и время нечего */
export const GUEST_SCREENS: readonly number[] = [SCREEN.gender, SCREEN.days, SCREEN.program];

// Серверные шаги 1..3: дни, напоминания со временем, программа. Экран пола спрашивает только приложение,
// а «Напоминать?» и «Время» на сервере один шаг — продолжаем с вопроса
const SCREEN_BY_SERVER_STEP = [SCREEN.days, SCREEN.remind, SCREEN.program];

export const resumeStep = (serverStep: number) => SCREEN_BY_SERVER_STEP[Math.min(Math.max(serverStep, 1), 3) - 1]!;

// Кнопка «Дальше» вне формы шага — шаг отдаёт сабмит наружу
export type StepHandle = { submit: () => void };
