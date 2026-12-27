import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'motion/react'
import { Controller, useForm, useWatch } from 'react-hook-form'

import { onboardingDaysSchema, type OnboardingDaysValues } from '@sportbot/api/entities/onboarding'
import { pluralize } from '@front-cmdt/utils/pluralize'
import { applyFieldErrors } from '@/shared/lib/form'
import { WEEKDAYS } from '@/shared/lib/weekdays'
import { ErrorText } from '@/shared/ui/kit/ErrorText'
import { MultiChoice } from '@/shared/ui/kit/MultiChoice'
import { Poster, Text } from '@/shared/ui/kit/Typography'

import { PUNCH } from '../model/motion'

type StepDaysProps = {
  formId: string
  defaultValues: OnboardingDaysValues
  onSubmit: (values: OnboardingDaysValues) => Promise<unknown>
}

const DAY_OPTIONS = WEEKDAYS.map(d => ({ value: d.value, label: d.short }))

// Шаг 1: тренировочные дни. Крупная цифра — сколько раз в неделю получилось
export const StepDays = ({ formId, defaultValues, onSubmit }: StepDaysProps) => {
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<OnboardingDaysValues>({ resolver: zodResolver(onboardingDaysSchema), defaultValues })
  const count = useWatch({ control, name: 'trainingDays' }).length

  return (
    <form
      id={formId}
      className='flex flex-col gap-6'
      onSubmit={handleSubmit(values => onSubmit(values).catch(error => applyFieldErrors(error, setError)))}
    >
      <div className='flex flex-col items-center gap-3'>
        <motion.div
          key={count}
          initial={{ scale: 0.7 }}
          animate={{ scale: 1 }}
          transition={PUNCH}
        >
          <Poster
            size='display'
            numeric
          >
            {count}
          </Poster>
        </motion.div>
        <Text
          size='sm'
          className='text-sb-ink/55'
        >
          {count === 0
            ? 'Выбери хотя бы один день'
            : `${pluralize(count, ['раз', 'раза', 'раз'], { withCount: false })} в неделю`}
        </Text>
      </div>
      <Controller
        control={control}
        name='trainingDays'
        render={({ field }) => (
          <MultiChoice
            aria-label='Тренировочные дни'
            columns={7}
            options={DAY_OPTIONS}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <ErrorText errors={errors.trainingDays} />
    </form>
  )
}
