import { forwardRef, useImperativeHandle } from 'react';
import { View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';

import { onboardingGenderSchema, type OnboardingGenderValues } from '@sportbot/api/entities/onboarding';
import { GENDERS, type Gender } from '@sportbot/api/entities/profile';
import { applyFieldErrors } from '@/shared/lib/form';
import { ChoiceGroup, ChoiceTile } from '@/shared/ui/kit/ChoiceTile';
import { ErrorText } from '@/shared/ui/kit/ErrorText';

import type { StepHandle } from '../model/steps';

export type { StepHandle };

type StepGenderProps = {
  defaultValues: Partial<OnboardingGenderValues>;
  onSubmit: (values: OnboardingGenderValues) => Promise<unknown>;
  onPick: (gender: Gender) => void;
};

// Шаг 0: пол — сразу задаёт расцветку приложения
export const StepGender = forwardRef<StepHandle, StepGenderProps>(({ defaultValues, onSubmit, onPick }, ref) => {
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<OnboardingGenderValues>({ resolver: zodResolver(onboardingGenderSchema), defaultValues });

  useImperativeHandle(ref, () => ({ submit: handleSubmit((values) => onSubmit(values).catch((e) => applyFieldErrors(e, setError))) }));

  return (
    <View className="gap-3">
      <Controller
        control={control}
        name="gender"
        render={({ field }) => (
          <ChoiceGroup accessibilityLabel="Пол" columns={2}>
            {GENDERS.map((option) => (
              <ChoiceTile
                key={option.value}
                title={option.label}
                selected={field.value === option.value}
                className="min-h-40"
                // Расцветку показываем сразу при выборе, сохранится она по «Дальше»
                onSelect={() => {
                  field.onChange(option.value);
                  onPick(option.value);
                }}
              />
            ))}
          </ChoiceGroup>
        )}
      />
      <ErrorText errors={errors.gender} />
    </View>
  );
});

StepGender.displayName = 'StepGender';
