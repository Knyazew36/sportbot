import type { OnboardingTimesValues } from '@sportbot/api/entities/onboarding';

export const REMIND_OPTIONS = [
  { value: 'yes', label: 'Пиши мне' },
  { value: 'no', label: 'Не надо' },
] as const;

export const ASK_MODES = [
  { value: 'remind', label: 'Повторять' },
  { value: 'once', label: 'Один раз' },
] as const;

export const ASK_MODE_HINT: Record<OnboardingTimesValues['askMode'], string> = {
  remind: 'Не ответишь — утреннее сообщение повторю через 2 часа, вечернее на следующее утро.',
  once: 'Каждое сообщение приходит один раз, без повторов.',
};
