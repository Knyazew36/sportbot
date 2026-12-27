import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'

import { onboardingGenderSchema, type OnboardingGenderValues } from '@sportbot/api/entities/onboarding'
import { type Gender, GENDERS } from '@sportbot/api/entities/profile'
import { applyFieldErrors } from '@/shared/lib/form'
import { ChoiceGroup, ChoiceTile } from '@/shared/ui/kit/ChoiceTile'
import { ErrorText } from '@/shared/ui/kit/ErrorText'

type StepGenderProps = {
  formId: string
  defaultValues: Partial<OnboardingGenderValues>
  onSubmit: (values: OnboardingGenderValues) => Promise<unknown>
  /** Перекрасить приложение сразу при выборе */
  onPick: (gender: Gender) => void
}

// Шаг 0: пол — сразу задаёт расцветку приложения
export const StepGender = ({ formId, defaultValues, onSubmit, onPick }: StepGenderProps) => {
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<OnboardingGenderValues>({ resolver: zodResolver(onboardingGenderSchema), defaultValues })

  return (
    <form
      id={formId}
      className='flex flex-col gap-3'
      onSubmit={handleSubmit(values => onSubmit(values).catch(error => applyFieldErrors(error, setError)))}
    >
      <Controller
        control={control}
        name='gender'
        render={({ field }) => (
          <ChoiceGroup
            aria-label='Пол'
            columns={2}
          >
            {GENDERS.map(o => (
              <ChoiceTile
                key={o.value}
                title={o.label}
                selected={field.value === o.value}
                onSelect={() => {
                  field.onChange(o.value)
                  onPick(o.value)
                }}
                className='min-h-40'
              />
            ))}
          </ChoiceGroup>
        )}
      />
      <ErrorText errors={errors.gender} />
    </form>
  )
}
