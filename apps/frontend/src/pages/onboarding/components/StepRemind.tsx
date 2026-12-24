import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'motion/react'
import { Controller, useForm } from 'react-hook-form'

import { onboardingRemindSchema, type OnboardingRemindValues } from '@sportbot/api/entities/onboarding'
import { applyFieldErrors } from '@/shared/lib/form'
import { ErrorText } from '@/shared/ui/kit/ErrorText'

import { ITEM_VARIANTS } from '../model/motion'
import { REMIND_OPTIONS } from '../model/remind'
import { BotPreview } from './BotPreview'
import { ChoiceTile } from './ChoiceTile'

type StepRemindProps = {
  formId: string
  defaultValues: Partial<OnboardingRemindValues>
  morningTime: string
  eveningTime: string
  onSubmit: (values: OnboardingRemindValues) => Promise<unknown>
  onPick: (remind: OnboardingRemindValues['remind']) => void
}

// Шаг 2: писать ли вообще. «Пиши мне» ведёт к выбору времени, «Не надо» заканчивает настройку
export const StepRemind = ({ formId, defaultValues, morningTime, eveningTime, onSubmit, onPick }: StepRemindProps) => {
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<OnboardingRemindValues>({ resolver: zodResolver(onboardingRemindSchema), defaultValues })

  return (
    <form
      id={formId}
      className='flex flex-col gap-6'
      onSubmit={handleSubmit(values => onSubmit(values).catch(error => applyFieldErrors(error, setError)))}
    >
      <Controller
        control={control}
        name='remind'
        render={({ field }) => (
          <>
            <BotPreview
              morningTime={morningTime}
              eveningTime={eveningTime}
              muted={field.value === 'no'}
            />
            <motion.div
              variants={ITEM_VARIANTS}
              role='radiogroup'
              aria-label='Напоминания'
              className='grid grid-cols-2 gap-3'
            >
              {REMIND_OPTIONS.map(o => (
                <ChoiceTile
                  key={o.value}
                  title={o.label}
                  selected={field.value === o.value}
                  onClick={() => {
                    field.onChange(o.value)
                    onPick(o.value)
                  }}
                  className='h-28'
                />
              ))}
            </motion.div>
          </>
        )}
      />
      <ErrorText errors={errors.remind} />
    </form>
  )
}
