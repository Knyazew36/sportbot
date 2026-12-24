import type { OnboardingState } from '@sportbot/api/entities/onboarding'

export const FORM_ID = 'onboarding-step'

export const STEPS = [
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
  { lead: 'во сколько писать —', title: 'Время' },
]

export const SCREEN = { gender: 0, days: 1, remind: 2, times: 3 } as const

// Серверные шаги 1..3: дни, напоминания со временем, конец настройки (своего экрана у него нет). Экран пола спрашивает только приложение,
// а «Напоминать?» и «Время» на сервере один шаг — продолжаем с вопроса
const SCREEN_BY_SERVER_STEP = [SCREEN.days, SCREEN.remind, SCREEN.remind]

export const resumeStep = (state: OnboardingState) => SCREEN_BY_SERVER_STEP[Math.min(Math.max(state.step, 1), 3) - 1]!
