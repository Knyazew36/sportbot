import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useForm } from 'react-hook-form';

import {
  type FastingSettings,
  type FastingSetupInput,
  fastingSetupSchema,
  type FastingSetupValues,
} from '@sportbot/api/entities/fasting';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { applyFieldErrors } from '@/shared/lib/form';
import { useUpdateFastingSettings } from '@/shared/local/entities/fasting';

// Форма настройки режима. Живёт выше разметки формы: кнопка сохранения стоит в липком низу экрана,
// а привязать её к форме по id, как в вебе, в RN нечем
export const useFastingSetupFlow = (settings: FastingSettings) => {
  const update = useUpdateFastingSettings();
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FastingSetupInput, unknown, FastingSetupValues>({
    resolver: zodResolver(fastingSetupSchema),
    defaultValues: {
      window: { start: settings.fastStart, minutes: settings.fastMinutes },
      remindBefore: settings.remindBefore,
      remindStart: settings.remindStart,
      remindGoal: settings.remindGoal,
      streakMode: settings.streakMode,
      weeklyGoal: settings.weeklyGoal,
    },
  });

  const save = (values: FastingSetupValues) =>
    update
      .mutateAsync({
        ...values,
        enabled: true,
        disclaimerAcceptedAt: settings.disclaimerAcceptedAt ?? new Date().toISOString(),
      })
      // dismissTo: пришли с экрана голодания — возвращаемся на него, а не кладём второй поверх;
      // при первом включении его в стеке нет, и настройка заменяется им
      .then(() => router.dismissTo(routeHref(ROUTES.FASTING)))
      .catch((error) => applyFieldErrors(error, setError));

  return { control, errors, submit: handleSubmit(save), pending: update.isPending };
};

export type FastingSetupFlow = ReturnType<typeof useFastingSetupFlow>;
