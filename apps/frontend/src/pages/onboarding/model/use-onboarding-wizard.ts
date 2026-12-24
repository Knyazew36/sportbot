import { useState } from 'react'

import {
  ASK_MODE_FIELDS,
  type OnboardingDaysValues,
  type OnboardingGenderValues,
  type OnboardingRemindValues,
  type OnboardingState,
  type OnboardingTimesValues,
  useFinishOnboarding,
  useSaveOnboardingDays,
  useSaveOnboardingGender,
  useSaveOnboardingTimes,
} from '@sportbot/api/entities/onboarding'
import { type Gender, paletteForGender } from '@sportbot/api/entities/profile'
import { usePaletteChoice } from '@/shared/lib/hooks/use-palette'

import { resumeStep, SCREEN, STEPS } from './steps'

// Ответ «Напоминать?» известен, только если шаг со временем уже сохранён
const savedRemind = (state: OnboardingState): OnboardingRemindValues['remind'] | undefined =>
  state.step > 2 ? (state.questionsEnabled ? 'yes' : 'no') : undefined

/**
 * Первый запуск (business-tz, 13): пол и три шага с значениями по умолчанию. Продолжается с того шага,
 * где остановились в боте или приложении. Каждый шаг сохраняется на сервере до перехода к следующему
 */
export const useOnboardingWizard = (state: OnboardingState) => {
  const [step, setStep] = useState<number>(state.gender ? resumeStep(state) : SCREEN.gender)
  const [remind, setRemind] = useState(() => savedRemind(state))
  const [, setPalette] = usePaletteChoice()
  const saveGender = useSaveOnboardingGender()
  const saveDays = useSaveOnboardingDays()
  const saveTimes = useSaveOnboardingTimes()
  const finish = useFinishOnboarding()

  // Без напоминаний экрана времени нет: ответ про бота — последний
  const skipTimes = (remind ?? 'no') === 'no'
  // Программу не спрашиваем: сервер ставит первый шаблон витрины («Универсальная»), а выбранную раньше оставляет
  const complete = () => finish.mutateAsync({})

  // Пока время не сохраняли, предлагаем утро в 9:00 и без повторов, а не значения профиля по умолчанию
  const saved = state.step > 2
  const times: OnboardingTimesValues = {
    morningTime: saved ? state.morningTime : '09:00',
    eveningTime: state.eveningTime,
    askMode: saved && state.questionsEnabled && state.remindersEnabled ? 'remind' : 'once',
  }

  return {
    step,
    times,
    current: STEPS[step]!,
    last: step === SCREEN.times || (step === SCREEN.remind && skipTimes),
    total: step <= SCREEN.remind && skipTimes ? STEPS.length - 1 : STEPS.length,
    remind,
    pending: saveGender.isPending || saveDays.isPending || saveTimes.isPending || finish.isPending,
    back: () => setStep(s => s - 1),
    pickRemind: setRemind,
    // Перекрашиваем приложение сразу при выборе пола, до сохранения
    previewGender: (gender: Gender) => setPalette(paletteForGender(gender)),
    // Начавший настройку в боте продолжит со своего шага, а не с «Дней»
    submitGender: (values: OnboardingGenderValues) =>
      saveGender.mutateAsync(values).then(saved => {
        setPalette(paletteForGender(values.gender))
        setStep(resumeStep(saved))
      }),
    submitDays: (values: OnboardingDaysValues) => saveDays.mutateAsync(values).then(() => setStep(SCREEN.remind)),
    // «Нет» — бот не пишет, время оставляем как есть, настройка закончена
    submitRemind: async (values: OnboardingRemindValues) => {
      setRemind(values.remind)
      if (values.remind === 'yes') return setStep(SCREEN.times)
      await saveTimes.mutateAsync({
        morningTime: state.morningTime,
        eveningTime: state.eveningTime,
        ...ASK_MODE_FIELDS.off,
      })
      await complete()
    },
    submitTimes: ({ askMode, ...times }: OnboardingTimesValues) =>
      saveTimes.mutateAsync({ ...times, ...ASK_MODE_FIELDS[askMode] }).then(complete),
  }
}
