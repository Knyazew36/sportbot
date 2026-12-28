import { type Fast, type FastingSettings, fastingNow, type FastingNow } from '@sportbot/api/entities/fasting'

export type MockKey = 'fasting' | 'reached' | 'eating' | 'overdue' | 'setup'

export const MOCK_TABS: readonly { value: MockKey; label: string }[] = [
  { value: 'fasting', label: 'Голодание' },
  { value: 'reached', label: 'Цель взята' },
  { value: 'eating', label: 'Окно еды' },
  { value: 'overdue', label: 'Пора начинать' },
  { value: 'setup', label: 'Не настроено' },
]

const SETTINGS: FastingSettings = {
  enabled: true,
  fastStart: '20:00',
  fastMinutes: 16 * 60,
  remindBefore: 30,
  remindGoal: true,
  streakMode: 'DAILY',
  weeklyGoal: 5,
  disclaimerAcceptedAt: null,
}

// Даты локальные: часы на виджете должны читаться одинаково в любом часовом поясе
const at = (day: number, hours: number, minutes = 0) => new Date(2026, 11, day, hours, minutes).getTime()

const RUNNING: Fast = { id: 'mock', startedAt: new Date(at(27, 20)).toISOString(), endedAt: null, targetMinutes: 16 * 60 }

export type Mock = {
  now: number
  settings: FastingSettings
  state: FastingNow
}

const mock = (now: number, fasts: Fast[] = [], settings = SETTINGS): Mock => ({
  now,
  settings,
  state: fastingNow(settings, fasts, now),
})

export const MOCKS: Record<MockKey, Mock> = {
  fasting: mock(at(28, 5, 12), [RUNNING]),
  reached: mock(at(28, 12, 40), [RUNNING]),
  eating: mock(at(28, 16, 40)),
  overdue: mock(at(28, 21, 30)),
  setup: mock(at(28, 9, 41), [], { ...SETTINGS, enabled: false }),
}
