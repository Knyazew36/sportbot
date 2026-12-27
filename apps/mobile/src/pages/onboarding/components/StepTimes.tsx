import { forwardRef, useImperativeHandle } from 'react';
import { View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';

import { onboardingTimesSchema, type OnboardingTimesValues } from '@sportbot/api/entities/onboarding';
import { applyFieldErrors } from '@/shared/lib/form';
import { ErrorText } from '@/shared/ui/kit/ErrorText';
import { SoftTabs } from '@/shared/ui/kit/SoftTabs';
import { Text } from '@/shared/ui/kit/Typography';
import { SoftDateTimeField } from '@/widgets/soft-date-field/SoftDateTimeField';

import { ASK_MODE_HINT, ASK_MODES } from '../model/remind';
import type { StepHandle } from '../model/steps';

type StepTimesProps = {
  defaultValues: OnboardingTimesValues;
  onSubmit: (values: OnboardingTimesValues) => Promise<unknown>;
};

const FIELDS = [
  { name: 'morningTime', label: 'Утром' },
  { name: 'eveningTime', label: 'Вечером' },
] as const;

// Шаг 2, если напоминать: когда бот утром спросит про тренировку и вечером — как прошло, и повторять ли без ответа
export const StepTimes = forwardRef<StepHandle, StepTimesProps>(({ defaultValues, onSubmit }, ref) => {
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<OnboardingTimesValues>({ resolver: zodResolver(onboardingTimesSchema), defaultValues });

  useImperativeHandle(ref, () => ({
    submit: handleSubmit((values) => onSubmit(values).catch((e) => applyFieldErrors(e, setError))),
  }));

  return (
    <View className="gap-8">
      <View className="gap-2">
        <View className="flex-row gap-2">
          {FIELDS.map((f) => (
            <View key={f.name} className="flex-1">
              <Controller
                control={control}
                name={f.name}
                render={({ field: { value, onChange } }) => (
                  <SoftDateTimeField mode="time" large label={f.label} value={value} onChange={onChange} error={errors[f.name]} />
                )}
              />
            </View>
          ))}
        </View>
        <Text size="xs" className="text-sb-ink/55 text-center">
          по московскому времени
        </Text>
      </View>
      <View className="gap-3">
        <Text size="sm" medium>
          Если не ответишь
        </Text>
        <Controller
          control={control}
          name="askMode"
          render={({ field }) => (
            <>
              <SoftTabs
                ariaLabel="Если не ответишь"
                options={ASK_MODES}
                value={field.value ?? ('' as OnboardingTimesValues['askMode'])}
                onValueChange={field.onChange}
                stretch
              />
              <Text size="xs" className="text-sb-ink/55 min-h-9">
                {field.value && ASK_MODE_HINT[field.value]}
              </Text>
            </>
          )}
        />
        <ErrorText errors={errors.askMode} />
      </View>
    </View>
  );
});

StepTimes.displayName = 'StepTimes';
