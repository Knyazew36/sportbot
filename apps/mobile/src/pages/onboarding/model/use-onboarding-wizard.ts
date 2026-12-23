import { useState } from 'react';

import {
  ASK_MODE_FIELDS,
  type OnboardingDaysValues,
  type OnboardingGenderValues,
  type OnboardingProgramValues,
  type OnboardingRemindValues,
  type OnboardingState,
  type OnboardingTimesValues,
} from '@sportbot/api/entities/onboarding';
import { type Gender, paletteForGender } from '@sportbot/api/entities/profile';

import { useIsGuest } from '@/shared/api';
import {
  useFinishOnboarding,
  useSaveOnboardingDays,
  useSaveOnboardingGender,
  useSaveOnboardingTimes,
} from '@/shared/local/entities/onboarding';

import { useTheme } from '@/shared/theme/ThemeProvider';

import { ALL_SCREENS, GUEST_SCREENS, resumeStep, SCREEN, STEPS } from './steps';

// Ответ «Напоминать?» известен, только если шаг со временем уже сохранён
const savedRemind = (state: OnboardingState): OnboardingRemindValues['remind'] | undefined =>
  state.step > 2 ? (state.questionsEnabled ? 'yes' : 'no') : undefined;

/**
 * Первый запуск: пол и три шага с значениями по умолчанию. Продолжается с того шага,
 * где остановились в боте или приложении. Каждый шаг сохраняется в базе телефона, на сервер — синком.
 * Логика — как во фронте (pages/onboarding/model/use-onboarding-wizard.ts), без JSX
 */
export const useOnboardingWizard = (state: OnboardingState) => {
  const guest = useIsGuest();
  const screens = guest ? GUEST_SCREENS : ALL_SCREENS;
  // Гость с сохранёнными днями продолжает с программы: экранов про бота у него нет
  const resume = (serverStep: number) => {
    const screen = resumeStep(serverStep);
    return screens.includes(screen) ? screen : SCREEN.program;
  };
  const [step, setStep] = useState<number>(state.gender ? resume(state.step) : SCREEN.gender);
  const [remind, setRemind] = useState(() => savedRemind(state));
  const { setPalette } = useTheme();
  const saveGender = useSaveOnboardingGender();
  const saveDays = useSaveOnboardingDays();
  const saveTimes = useSaveOnboardingTimes();
  const finish = useFinishOnboarding();

  return {
    step,
    position: screens.indexOf(step),
    total: screens.length,
    current: STEPS[step]!,
    hint: (guest && STEPS[step]!.guestHint) || STEPS[step]!.hint,
    last: step === SCREEN.program,
    remind,
    pending: saveGender.isPending || saveDays.isPending || saveTimes.isPending || finish.isPending,
    // Отказавшийся от напоминаний экран времени не видел — возвращаем к вопросу
    back: () =>
      setStep((s) => (s === SCREEN.program && remind === 'no' && !guest ? SCREEN.remind : screens[screens.indexOf(s) - 1]!)),
    // Перекрашиваем приложение сразу при выборе пола, до сохранения
    previewGender: (gender: Gender) => setPalette(paletteForGender(gender)),
    // Начавший настройку в боте продолжит со своего шага, а не с «Дней»
    submitGender: (values: OnboardingGenderValues) =>
      saveGender.mutateAsync(values).then((saved) => {
        setPalette(paletteForGender(values.gender));
        setStep(resume(saved.step));
      }),
    submitDays: (values: OnboardingDaysValues) => saveDays.mutateAsync(values).then(() => setStep(guest ? SCREEN.program : SCREEN.remind)),
    // «Нет» — бот не пишет, время оставляем как есть, экран времени пропускаем
    submitRemind: async (values: OnboardingRemindValues) => {
      setRemind(values.remind);
      if (values.remind === 'yes') return setStep(SCREEN.times);
      await saveTimes.mutateAsync({
        morningTime: state.morningTime,
        eveningTime: state.eveningTime,
        ...ASK_MODE_FIELDS.off,
      });
      setStep(SCREEN.program);
    },
    submitTimes: ({ askMode, ...times }: OnboardingTimesValues) =>
      saveTimes.mutateAsync({ ...times, ...ASK_MODE_FIELDS[askMode] }).then(() => setStep(SCREEN.program)),
    // После конца настройки гвард сам уведёт на «Сегодня»
    submitProgram: ({ choice }: OnboardingProgramValues) =>
      finish.mutateAsync(choice === 'scratch' ? { scratch: true } : { templateId: choice }),
  };
};
