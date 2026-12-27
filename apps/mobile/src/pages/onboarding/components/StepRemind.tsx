import { forwardRef, useImperativeHandle } from 'react';
import { View } from 'react-native';
import { Bell, BellOff } from 'lucide-react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';

import { onboardingRemindSchema, type OnboardingRemindValues } from '@sportbot/api/entities/onboarding';
import { applyFieldErrors } from '@/shared/lib/form';
import { ChoiceGroup, ChoiceTile } from '@/shared/ui/kit/ChoiceTile';
import { ErrorText } from '@/shared/ui/kit/ErrorText';

import { REMIND_OPTIONS } from '../model/remind';
import type { StepHandle } from '../model/steps';
import { BotPreview } from './BotPreview';

type StepRemindProps = {
  defaultValues: Partial<OnboardingRemindValues>;
  morningTime: string;
  eveningTime: string;
  onSubmit: (values: OnboardingRemindValues) => Promise<unknown>;
  onPick: (remind: OnboardingRemindValues['remind']) => void;
};

// Шаг 2: писать ли вообще. «Пиши мне» ведёт к выбору времени, «Не надо» заканчивает настройку
export const StepRemind = forwardRef<StepHandle, StepRemindProps>(({ defaultValues, morningTime, eveningTime, onSubmit, onPick }, ref) => {
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<OnboardingRemindValues>({ resolver: zodResolver(onboardingRemindSchema), defaultValues });

  useImperativeHandle(ref, () => ({
    submit: handleSubmit((values) => onSubmit(values).catch((e) => applyFieldErrors(e, setError))),
  }));

  return (
    <View className="gap-6">
      <Controller
        control={control}
        name="remind"
        render={({ field }) => (
          <>
            <BotPreview morningTime={morningTime} eveningTime={eveningTime} muted={field.value === 'no'} />
            <ChoiceGroup accessibilityLabel="Напоминания" columns={2}>
              {REMIND_OPTIONS.map((option) => (
                <ChoiceTile
                  key={option.value}
                  title={option.label}
                  icon={option.value === 'yes' ? Bell : BellOff}
                  selected={field.value === option.value}
                  className="min-h-28"
                  onSelect={() => {
                    field.onChange(option.value);
                    onPick(option.value);
                  }}
                />
              ))}
            </ChoiceGroup>
          </>
        )}
      />
      <ErrorText errors={errors.remind} />
    </View>
  );
});

StepRemind.displayName = 'StepRemind';
