import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'motion/react'
import { Controller, useForm, useWatch } from 'react-hook-form'

import { onboardingDaysSchema, type OnboardingDaysValues } from '@sportbot/api/entities/onboarding'
import { pluralize } from '@front-cmdt/utils/pluralize'
import { applyFieldErrors } from '@/shared/lib/form'
import { WEEKDAYS } from '@/shared/lib/weekdays'
import { ErrorText } from '@/shared/ui/kit/ErrorText'
import { Eyebrow, Poster } from '@/shared/ui/kit/Typography'
import { ToggleGroup, ToggleGroupItem } from '@/shared/ui/shadcn/toggle-group'

import { ITEM_VARIANTS, PUNCH } from '../model/motion'

type StepDaysProps = {
  formId: string
  defaultValues: OnboardingDaysValues
  onSubmit: (values: OnboardingDaysValues) => Promise<unknown>
}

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
      <motion.div
        variants={ITEM_VARIANTS}
        className='flex flex-col items-center gap-4'
      >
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
        <Eyebrow as='p'>{count === 0 ? 'выбери хотя бы один день' : `${pluralize(count, ['раз', 'раза', 'раз'], { withCount: false })} в неделю`}</Eyebrow>
      </motion.div>
      <motion.div variants={ITEM_VARIANTS}>
        <Controller
          control={control}
          name='trainingDays'
          render={({ field }) => (
            <ToggleGroup
              multiple
              value={field.value.map(String)}
              onValueChange={next => field.onChange(next.map(Number))}
              spacing={1.5}
              className='grid w-full grid-cols-7'
              aria-label='Тренировочные дни'
            >
              {WEEKDAYS.map(d => (
                <ToggleGroupItem
                  key={d.value}
                  value={String(d.value)}
                  className='h-20 min-w-0 px-0'
                >
                  {d.short}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          )}
        />
      </motion.div>
      <ErrorText errors={errors.trainingDays} />
    </form>
  )
}
