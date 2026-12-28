import { forwardRef, useImperativeHandle } from 'react';
import { View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';

import { onboardingTimesSchema, type OnboardingTimesValues } from '@sportbot/api/entities/onboarding';
import { applyFieldErrors } from '@/shared/lib/form';
import { Text } from '@/shared/ui/kit/Typography';
import { SoftDateTimeField } from '@/widgets/soft-date-field/SoftDateTimeField';

import type { StepHandle } from '../model/steps';

type StepTimesProps = {
  defaultValues: OnboardingTimesValues;
  onSubmit: (values: OnboardingTimesValues) => Promise<unknown>;
};

const FIELDS = [
  { name: 'morningTime', label: 'Утром' },
] as const;

// Шаг 2, если напоминать: когда бот утром спросит про тренировку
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
    </View>
  );
});

StepTimes.displayName = 'StepTimes';
