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
import { Button } from '@/shared/ui/kit/Button';
import { Eyebrow, Poster } from '@/shared/ui/kit/Typography';

import type { StepHandle } from '../model/steps';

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
    <View className="gap-6">
      <View className="items-center gap-2">
        {/* Ключ по числу: новая цифра «ударяет» */}
        <Animated.View key={count} entering={ZoomIn.duration(250)}>
          <Poster size="display" className="leading-[128px]">{String(count)}</Poster>
        </Animated.View>
        <Eyebrow>{count === 0 ? 'выбери хотя бы один день' : `${pluralize(count, ['раз', 'раза', 'раз'], { withCount: false })} в неделю`}</Eyebrow>
      </View>
      <Controller
        control={control}
        name="trainingDays"
        render={({ field }) => (
          <View accessibilityLabel="Тренировочные дни" className="flex-row gap-1.5">
            {WEEKDAYS.map((day) => {
              const selected = field.value.includes(day.value);
              return (
                <View key={day.value} className="flex-1">
                  <Button
                    block
                    variant={selected ? 'default' : 'outline'}
                    contentClassName="h-20 px-0"
                    accessibilityLabel={day.short}
                    onPress={() =>
                      field.onChange(
                        selected ? field.value.filter((value) => value !== day.value) : [...field.value, day.value].sort(),
                      )
                    }
                  >
                    {day.short}
                  </Button>
                </View>
              );
            })}
          </View>
        )}
      />
      <ErrorText errors={errors.trainingDays} />
    </View>
  );
});

StepDays.displayName = 'StepDays';
