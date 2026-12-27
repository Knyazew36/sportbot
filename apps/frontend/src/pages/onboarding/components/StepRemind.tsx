import { zodResolver } from '@hookform/resolvers/zod'
import { BellIcon, BellOffIcon } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'

import { onboardingRemindSchema, type OnboardingRemindValues } from '@sportbot/api/entities/onboarding'
import { applyFieldErrors } from '@/shared/lib/form'
import { ChoiceGroup, ChoiceTile } from '@/shared/ui/kit/ChoiceTile'
import { ErrorText } from '@/shared/ui/kit/ErrorText'

import { REMIND_OPTIONS } from '../model/remind'
import { BotPreview } from './BotPreview'

type StepRemindProps = {
  formId: string
  defaultValues: Partial<OnboardingRemindValues>
  morningTime: string
  eveningTime: string
  onSubmit: (values: OnboardingRemindValues) => Promise<unknown>
  onPick: (remind: OnboardingRemindValues['remind']) => void
}

const ICONS = { yes: BellIcon, no: BellOffIcon }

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
            <ChoiceGroup
              aria-label='Напоминания'
              columns={2}
            >
              {REMIND_OPTIONS.map(o => (
                <ChoiceTile
                  key={o.value}
                  icon={ICONS[o.value]}
                  title={o.label}
                  selected={field.value === o.value}
                  onSelect={() => {
                    field.onChange(o.value)
                    onPick(o.value)
                  }}
                  className='min-h-28'
                />
              ))}
            </ChoiceGroup>
          </>
        )}
      />
      <ErrorText errors={errors.remind} />
    </form>
  )
}
