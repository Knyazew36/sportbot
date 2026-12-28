import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import { onboardingTimesSchema, type OnboardingTimesValues } from '@sportbot/api/entities/onboarding'
import { applyFieldErrors } from '@/shared/lib/form'
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField'


type StepTimesProps = {
  formId: string
  defaultValues: OnboardingTimesValues
  onSubmit: (values: OnboardingTimesValues) => Promise<unknown>
}

const FIELDS = [
  { name: 'morningTime', label: 'Утром' },
] as const

// Крупные цифры по центру; значок часов браузера убран — поле открывает выбор по тапу
const TIME_INPUT =
  'h-20 [&_input]:font-display [&_input]:text-center [&_input]:text-[36px] [&_input]:font-bold [&_input::-webkit-calendar-picker-indicator]:hidden [&_input::-webkit-datetime-edit]:flex [&_input::-webkit-datetime-edit]:justify-center'

// Шаг 2, если напоминать: во сколько писать
export const StepTimes = ({ formId, defaultValues, onSubmit }: StepTimesProps) => {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<OnboardingTimesValues>({ resolver: zodResolver(onboardingTimesSchema), defaultValues })

  return (
    <form
      id={formId}
      className='flex flex-col gap-6'
      onSubmit={handleSubmit(values => onSubmit(values).catch(error => applyFieldErrors(error, setError)))}
    >
      <div className='grid gap-2'>
        {FIELDS.map(f => (
          <SoftFieldBox
            key={f.name}
            label={f.label}
            error={errors[f.name]?.message}
          >
            <SoftInput
              type='time'
              className={TIME_INPUT}
              {...register(f.name)}
            />
          </SoftFieldBox>
        ))}
      </div>
    </form>
  )
}
