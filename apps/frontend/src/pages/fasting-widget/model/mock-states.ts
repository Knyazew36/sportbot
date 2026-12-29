import { type FastingSettings, fastingNow, type FastingNow } from '@sportbot/api/entities/fasting'

export type MockKey = 'fasting' | 'eating' | 'setup'

export const MOCK_TABS: readonly { value: MockKey; label: string }[] = [
  { value: 'fasting', label: 'Есть нельзя' },
  { value: 'eating', label: 'Окно еды' },
  { value: 'setup', label: 'Не настроено' },
]

const SETTINGS: FastingSettings = {
  enabled: true,
  fastStart: '20:00',
  fastMinutes: 16 * 60,
  remindBefore: 30,
  remindStart: true,
  remindGoal: true,
  streakMode: 'DAILY',
  weeklyGoal: 5,
  disclaimerAcceptedAt: null,
}

// Даты локальные: часы на виджете должны читаться одинаково в любом часовом поясе
const at = (day: number, hours: number, minutes = 0) => new Date(2026, 11, day, hours, minutes).getTime()

export type Mock = {
  now: number
  settings: FastingSettings
  state: FastingNow
}

const mock = (now: number, settings = SETTINGS): Mock => ({
  now,
  settings,
  state: fastingNow(settings, [], now),
})

export const MOCKS: Record<MockKey, Mock> = {
  fasting: mock(at(28, 5, 12)),
  eating: mock(at(28, 16, 40)),
  setup: mock(at(28, 9, 41), { ...SETTINGS, enabled: false }),
}
