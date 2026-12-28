import { forwardRef, useImperativeHandle } from 'react';
import { View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';

import { onboardingDaysSchema, type OnboardingDaysValues } from '@sportbot/api/entities/onboarding';
import { pluralize } from '@front-cmdt/utils/pluralize';
import { applyFieldErrors } from '@/shared/lib/form';
import { WEEKDAYS } from '@/shared/lib/weekdays';
import { ErrorText } from '@/shared/ui/kit/ErrorText';
import { MultiChoice } from '@/shared/ui/kit/MultiChoice';
import { Text } from '@/shared/ui/kit/Typography';

import type { StepHandle } from '../model/steps';

const DAY_OPTIONS = WEEKDAYS.map((day) => ({ value: day.value, label: day.short }));

type StepDaysProps = {
  defaultValues: OnboardingDaysValues;
  onSubmit: (values: OnboardingDaysValues) => Promise<unknown>;
};

// Шаг 1: в какие дни бот утром предложит тренировку
export const StepDays = forwardRef<StepHandle, StepDaysProps>(({ defaultValues, onSubmit }, ref) => {
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<OnboardingDaysValues>({ resolver: zodResolver(onboardingDaysSchema), defaultValues });
  const count = useWatch({ control, name: 'trainingDays' }).length;

  useImperativeHandle(ref, () => ({
    submit: handleSubmit((values) => onSubmit(values).catch((e) => applyFieldErrors(e, setError))),
  }));

  return (
    <View className="gap-6 pb-14">
      <View className="items-center gap-2">
        {/* Ключ по числу: новая цифра «ударяет» */}
        <Animated.View key={count} entering={ZoomIn.duration(250)}>
          <Text className="font-display text-sb-ink text-[96px] leading-[128px]" style={{ fontVariant: ['tabular-nums'] }}>
            {count}
          </Text>
        </Animated.View>
        <Text size="sm" className="text-sb-ink/55">
          {count === 0 ? 'выбери хотя бы один день' : `${pluralize(count, ['раз', 'раза', 'раз'], { withCount: false })} в неделю`}
        </Text>
      </View>
      <Controller
        control={control}
        name="trainingDays"
        render={({ field }) => (
          <MultiChoice
            accessibilityLabel="Тренировочные дни"
            columns={7}
            options={DAY_OPTIONS}
            value={field.value}
            onChange={(days) => field.onChange([...days].sort())}
          />
        )}
      />
      <ErrorText errors={errors.trainingDays} />
    </View>
  );
});

StepDays.displayName = 'StepDays';
