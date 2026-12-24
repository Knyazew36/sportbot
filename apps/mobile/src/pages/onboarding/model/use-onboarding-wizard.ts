import { useState } from 'react';

import {
  ASK_MODE_FIELDS,
  type OnboardingDaysValues,
  type OnboardingGenderValues,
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
  // Экранов про бота у гостя нет: с сохранёнными днями возвращается к ним
  const resume = (serverStep: number) => {
    const screen = resumeStep(serverStep);
    return screens.includes(screen) ? screen : SCREEN.days;
  };
  const [step, setStep] = useState<number>(state.gender ? resume(state.step) : SCREEN.gender);
  const [remind, setRemind] = useState(() => savedRemind(state));
  const { setPalette } = useTheme();
  const saveGender = useSaveOnboardingGender();
  const saveDays = useSaveOnboardingDays();
  const saveTimes = useSaveOnboardingTimes();
  const finish = useFinishOnboarding();

  // Без напоминаний экрана времени нет: ответ про бота — последний
  const skipTimes = (remind ?? 'no') === 'no';
  const shown = !guest && step <= SCREEN.remind && skipTimes ? screens.filter((s) => s !== SCREEN.times) : screens;
  // Программу не спрашиваем: ставится первый шаблон витрины («Универсальная»), а выбранная раньше остаётся
  const complete = () => finish.mutateAsync({});

  // Пока время не сохраняли, предлагаем утро в 9:00 и без повторов, а не значения профиля по умолчанию
  const saved = state.step > 2;
  const times: OnboardingTimesValues = {
    morningTime: saved ? state.morningTime : '09:00',
    eveningTime: state.eveningTime,
    askMode: saved && state.questionsEnabled && state.remindersEnabled ? 'remind' : 'once',
  };

  return {
    step,
    times,
    position: screens.indexOf(step),
    total: shown.length,
    current: STEPS[step]!,
    last: guest ? step === SCREEN.days : step === SCREEN.times || (step === SCREEN.remind && skipTimes),
    remind,
    pending: saveGender.isPending || saveDays.isPending || saveTimes.isPending || finish.isPending,
    back: () => setStep((s) => screens[screens.indexOf(s) - 1]!),
    pickRemind: setRemind,
    // Перекрашиваем приложение сразу при выборе пола, до сохранения
    previewGender: (gender: Gender) => setPalette(paletteForGender(gender)),
    // Начавший настройку в боте продолжит со своего шага, а не с «Дней»
    submitGender: (values: OnboardingGenderValues) =>
      saveGender.mutateAsync(values).then((saved) => {
        setPalette(paletteForGender(values.gender));
        setStep(resume(saved.step));
      }),
    submitDays: async (values: OnboardingDaysValues) => {
      await saveDays.mutateAsync(values);
      if (guest) await complete();
      else setStep(SCREEN.remind);
    },
    // «Нет» — бот не пишет, время оставляем как есть, настройка закончена
    submitRemind: async (values: OnboardingRemindValues) => {
      setRemind(values.remind);
      if (values.remind === 'yes') return setStep(SCREEN.times);
      await saveTimes.mutateAsync({
        morningTime: state.morningTime,
        eveningTime: state.eveningTime,
        ...ASK_MODE_FIELDS.off,
      });
      await complete();
    },
    submitTimes: ({ askMode, ...times }: OnboardingTimesValues) =>
      saveTimes.mutateAsync({ ...times, ...ASK_MODE_FIELDS[askMode] }).then(complete),
  };
};
