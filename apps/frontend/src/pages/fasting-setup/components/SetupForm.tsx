import { zodResolver } from '@hookform/resolvers/zod'
import {
  type FastingSettings,
  type FastingSetupInput,
  fastingSetupSchema,
  type FastingSetupValues,
  useUpdateFastingSettings,
} from '@sportbot/api/entities/fasting'
import { Controller, useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'

import { ROUTES } from '@/shared/config/paths'
import { applyFieldErrors } from '@/shared/lib/form'
import { ErrorText } from '@/shared/ui/kit/ErrorText'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { SoftSwitch } from '@/shared/ui/kit/SoftSwitch'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'
import { Stepper } from '@/shared/ui/kit/Stepper'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text } from '@/shared/ui/kit/Typography'

import { FORM_ID, REMIND_BEFORE, STREAK_MODES } from '../model/options'

import { ContraNote } from './ContraNote'
import { WindowField } from './WindowField'

// Настройка режима: окно на круге, напоминания и правило серии. Кнопка сохранения — в липком низу экрана,
// к форме привязана через id
export const SetupForm = ({ settings }: { settings: FastingSettings }) => {
  const update = useUpdateFastingSettings()
  const navigate = useNavigate()
  const {
    control,
    handleSubmit,
    setError,
    watch,
    formState: { errors },
  } = useForm<FastingSetupInput, unknown, FastingSetupValues>({
    resolver: zodResolver(fastingSetupSchema),
    defaultValues: {
      window: { start: settings.fastStart, minutes: settings.fastMinutes },
      remindBefore: settings.remindBefore,
      remindStart: settings.remindStart,
      remindGoal: settings.remindGoal,
      streakMode: settings.streakMode,
      weeklyGoal: settings.weeklyGoal,
    },
  })
  const streakMode = watch('streakMode')

  const save = (values: FastingSetupValues) =>
    update
      .mutateAsync({
        ...values,
        enabled: true,
        disclaimerAcceptedAt: settings.disclaimerAcceptedAt ?? new Date().toISOString(),
      })
      .then(() => navigate(ROUTES.FASTING))
      .catch(error => applyFieldErrors(error, setError))

  return (
    <form
      id={FORM_ID}
      className='flex flex-col gap-8'
      onSubmit={handleSubmit(save)}
    >
      {!settings.disclaimerAcceptedAt && <ContraNote />}

      <SoftSection title='Режим'>
        <Controller
          control={control}
          name='window'
          render={({ field }) => (
            <WindowField
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
        <ErrorText errors={errors.window?.minutes} />
      </SoftSection>

      <SoftSection title='Напоминания'>
        <RowGroup>
          <Row
            title='Перед концом окна еды'
            meta='Чтобы успеть поесть'
          >
            <Controller
              control={control}
              name='remindBefore'
              render={({ field }) => (
                <SoftTabs
                  ariaLabel='За сколько напомнить о конце окна еды'
                  size='sm'
                  stretch
                  options={REMIND_BEFORE}
                  value={String(field.value) as (typeof REMIND_BEFORE)[number]['value']}
                  onValueChange={value => field.onChange(Number(value))}
                />
              )}
            />
          </Row>
          <Controller
            control={control}
            name='remindStart'
            render={({ field }) => (
              <Row
                title='Начало без еды'
                meta='Когда пора перестать есть'
                htmlFor='remind-start'
                trail={
                  <SoftSwitch
                    id='remind-start'
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                }
              />
            )}
          />
          <Controller
            control={control}
            name='remindGoal'
            render={({ field }) => (
              <Row
                title='Можно есть'
                meta='Когда отрезок без еды закончился'
                htmlFor='remind-goal'
                trail={
                  <SoftSwitch
                    id='remind-goal'
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                }
              />
            )}
          />
        </RowGroup>
      </SoftSection>

      <SoftSection title='Период'>
        <Controller
          control={control}
          name='streakMode'
          render={({ field }) => (
            <SoftTabs
              ariaLabel='Как считать серию'
              stretch
              options={STREAK_MODES}
              value={field.value}
              onValueChange={field.onChange}
            />
          )}
        />
        {streakMode === 'WEEKLY' ? (
          <Tile className='flex flex-col gap-3'>
            <Controller
              control={control}
              name='weeklyGoal'
              render={({ field }) => (
                <Stepper
                  aria-label='Дней в неделю'
                  value={field.value}
                  onChange={field.onChange}
                  min={1}
                  max={6}
                  unit='из 7'
                />
              )}
            />
            <Text
              size='xs'
              className='text-sb-ink/55 text-center text-balance'
            >
              Серия растёт каждую неделю, где набрано столько дней. Пропущенный день её не рвёт
            </Text>
          </Tile>
        ) : (
          <Text
            size='xs'
            className='text-sb-ink/55 px-2'
          ></Text>
        )}
      </SoftSection>
    </form>
  )
}
