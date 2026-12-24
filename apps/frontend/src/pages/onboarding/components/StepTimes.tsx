import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'motion/react'
import { Controller, useForm } from 'react-hook-form'

import { onboardingTimesSchema, type OnboardingTimesValues } from '@sportbot/api/entities/onboarding'
import { applyFieldErrors } from '@/shared/lib/form'
import { ErrorText } from '@/shared/ui/kit/ErrorText'
import { Segmented } from '@/shared/ui/kit/Segmented'
import { Eyebrow, Text } from '@/shared/ui/kit/Typography'
import { Input } from '@/shared/ui/shadcn/input'

import { ITEM_VARIANTS } from '../model/motion'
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
      className='flex flex-col gap-8'
      onSubmit={handleSubmit(values => onSubmit(values).catch(error => applyFieldErrors(error, setError)))}
    >
      <motion.div
        variants={ITEM_VARIANTS}
        className='flex flex-col gap-2'
      >
        <div className='grid grid-cols-2 gap-3'>
          {FIELDS.map(f => (
            <label
              key={f.name}
              className='flex flex-col gap-2'
            >
              <Eyebrow>{f.label}</Eyebrow>
              <Input
                type='time'
                aria-invalid={!!errors[f.name]}
                className='sb-poster border-foreground h-24 py-0 text-center text-[44px] leading-[1.2] [&::-webkit-datetime-edit]:leading-[1.2] [&::-webkit-datetime-edit-fields-wrapper]:p-0 [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-datetime-edit]:flex [&::-webkit-datetime-edit]:justify-center'
                {...register(f.name)}
              />
              <ErrorText errors={errors[f.name]} />
            </label>
          ))}
        </div>
        <Eyebrow
          as='p'
          className='text-center'
        >
          по московскому времени
        </Eyebrow>
      </motion.div>
      <motion.div
        variants={ITEM_VARIANTS}
        className='flex flex-col gap-3'
      >
        <Eyebrow as='p'>если не ответишь</Eyebrow>
        <Controller
          control={control}
          name='askMode'
          render={({ field }) => (
            <>
              <Segmented<OnboardingTimesValues['askMode'] | ''>
                options={ASK_MODES}
                value={field.value ?? ''}
                onValueChange={field.onChange}
                size='default'
                stretch
              />
              <Text
                size='xs'
                tone='muted'
                className='min-h-9'
              >
                {field.value && ASK_MODE_HINT[field.value]}
              </Text>
            </>
          )}
        />
        <ErrorText errors={errors.askMode} />
      </motion.div>
    </form>
  )
}
