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
      <SoftFieldBox
        label='Утром'
        error={errors.morningTime?.message}
      >
        <SoftInput
          type='time'
          {...register('morningTime')}
        />
      </SoftFieldBox>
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
            ? 'Утром спросит, будешь ли тренироваться'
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
      <Row
        title='Недельная сводка'
        meta={profile.weeklySummaryEnabled ? 'Бот пришлёт итоги в воскресенье вечером' : 'Выключена'}
        htmlFor='weekly-summary'
        trail={
          <SoftSwitch
            id='weekly-summary'
            checked={profile.weeklySummaryEnabled}
            disabled={update.isPending}
            onCheckedChange={weeklySummaryEnabled => update.mutate({ weeklySummaryEnabled })}
          />
        }
      />
      <Row
        title='Новости приложения'
        meta={profile.newsEnabled ? 'Бот расскажет о новых возможностях' : 'Выключены'}
        htmlFor='news'
        trail={
          <SoftSwitch
            id='news'
            checked={profile.newsEnabled}
            disabled={update.isPending}
            onCheckedChange={newsEnabled => update.mutate({ newsEnabled })}
          />
        }
      />
    </RowGroup>
  )
}

// Расписание (frontend-tz, 13.1): дни, время напоминания бота
export const ScheduleSection = ({ profile, title }: { profile: Profile; title?: string }) => (
  <SoftSection
    title={title}
    aside={`${pluralize(profile.trainingDays.length, DAY_FORMS)} в неделю`}
  >
    <ScheduleForm profile={profile} />
    <BotReminders profile={profile} />
  </SoftSection>
)
