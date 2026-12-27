import { pluralize } from '@front-cmdt/utils/pluralize'
import { zodResolver } from '@hookform/resolvers/zod'
import { CheckIcon } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'

import { type Profile, scheduleSchema, type ScheduleValues, useUpdateProfile } from '@sportbot/api/entities/profile'
import { applyFieldErrors } from '@/shared/lib/form'
import { WEEKDAYS } from '@/shared/lib/weekdays'
import { ErrorText } from '@/shared/ui/kit/ErrorText'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { MultiChoice } from '@/shared/ui/kit/MultiChoice'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { SoftSwitch } from '@/shared/ui/kit/SoftSwitch'

const DAY_FORMS: [string, string, string] = ['день', 'дня', 'дней']

const DAY_OPTIONS = WEEKDAYS.map(d => ({ value: d.value, label: d.short }))

const ScheduleForm = ({ profile }: { profile: Profile }) => {
  const update = useUpdateProfile()
  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<ScheduleValues>({
    resolver: zodResolver(scheduleSchema),
    values: {
      trainingDays: profile.trainingDays,
      morningTime: profile.morningTime,
      eveningTime: profile.eveningTime,
    },
  })

  return (
    <form
      className='flex flex-col gap-4'
      onSubmit={handleSubmit(values => update.mutateAsync(values).catch(error => applyFieldErrors(error, setError)))}
    >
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
      <div className='grid grid-cols-2 gap-2'>
        <SoftFieldBox
          label='Утром'
          error={errors.morningTime?.message}
        >
          <SoftInput
            type='time'
            {...register('morningTime')}
          />
        </SoftFieldBox>
        <SoftFieldBox
          label='Вечером'
          error={errors.eveningTime?.message}
        >
          <SoftInput
            type='time'
            {...register('eveningTime')}
          />
        </SoftFieldBox>
      </div>
      {isDirty && (
        <KeyButton
          type='submit'
          icon={CheckIcon}
          disabled={update.isPending}
        >
          Сохранить расписание
        </KeyButton>
      )}
    </form>
  )
}

// Переключатели сохраняются сразу, как таймеры в «Тренировке» — без кнопки формы
const BotReminders = ({ profile }: { profile: Profile }) => {
  const update = useUpdateProfile()
  return (
    <RowGroup>
      <Row
        title='Напоминания бота'
        meta={
          profile.questionsEnabled
            ? 'Утром спросит, будешь ли тренироваться, вечером — как прошло'
            : 'Выключены: бот сам не пишет. Тренировочный день без отметки здесь — пропуск'
        }
        htmlFor='questions'
        trail={
          <SoftSwitch
            id='questions'
            checked={profile.questionsEnabled}
            disabled={update.isPending}
            onCheckedChange={questionsEnabled => update.mutate({ questionsEnabled })}
          />
        }
      />
      {/* Повторять нечего, пока сами напоминания выключены */}
      {profile.questionsEnabled && (
        <Row
          title='Повторять'
          meta={
            profile.remindersEnabled
              ? 'Нет ответа — утреннее напоминание повторю через 2 часа, вечернее наутро'
              : 'Каждое напоминание приходит один раз'
          }
          htmlFor='reminders'
          trail={
            <SoftSwitch
              id='reminders'
              checked={profile.remindersEnabled}
              disabled={update.isPending}
              onCheckedChange={remindersEnabled => update.mutate({ remindersEnabled })}
            />
          }
        />
      )}
    </RowGroup>
  )
}

// Расписание (frontend-tz, 13.1): дни, время напоминаний бота и их повтор как в боте
export const ScheduleSection = ({ profile, title }: { profile: Profile; title?: string }) => (
  <SoftSection
    title={title}
    aside={`${pluralize(profile.trainingDays.length, DAY_FORMS)} в неделю`}
  >
    <ScheduleForm profile={profile} />
    <BotReminders profile={profile} />
  </SoftSection>
)
