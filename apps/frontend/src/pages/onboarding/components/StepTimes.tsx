import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'

import { onboardingTimesSchema, type OnboardingTimesValues } from '@sportbot/api/entities/onboarding'
import { applyFieldErrors } from '@/shared/lib/form'
import { ErrorText } from '@/shared/ui/kit/ErrorText'
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'
import { Text } from '@/shared/ui/kit/Typography'

import { ASK_MODE_HINT, ASK_MODES } from '../model/remind'

type StepTimesProps = {
  formId: string
  defaultValues: OnboardingTimesValues
  onSubmit: (values: OnboardingTimesValues) => Promise<unknown>
}

const FIELDS = [
  { name: 'morningTime', label: 'Утром' },
  { name: 'eveningTime', label: 'Вечером' },
] as const

// Крупные цифры по центру; значок часов браузера убран — поле открывает выбор по тапу
const TIME_INPUT =
  'h-20 [&_input]:font-display [&_input]:text-center [&_input]:text-[36px] [&_input]:font-bold [&_input::-webkit-calendar-picker-indicator]:hidden [&_input::-webkit-datetime-edit]:flex [&_input::-webkit-datetime-edit]:justify-center'

// Шаг 2, если напоминать: во сколько писать и повторять ли без ответа
export const StepTimes = ({ formId, defaultValues, onSubmit }: StepTimesProps) => {
  const {
    control,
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
      <div className='grid grid-cols-2 gap-2'>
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
      <div className='flex flex-col gap-2'>
        <Text
          size='sm'
          className='px-1 font-medium'
        >
          Если не ответишь
        </Text>
        <Controller
          control={control}
          name='askMode'
          render={({ field }) => (
            <>
              <SoftTabs
                ariaLabel='Если не ответишь'
                options={ASK_MODES}
                value={field.value}
                onValueChange={field.onChange}
                stretch
              />
              <Text
                size='xs'
                className='text-sb-ink/55 min-h-9 px-1'
              >
                {field.value && ASK_MODE_HINT[field.value]}
              </Text>
            </>
          )}
        />
        <ErrorText errors={errors.askMode} />
      </div>
    </form>
  )
}
