import { pluralize } from '@front-cmdt/utils/pluralize'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'

import {
  type Profile,
  scheduleSchema,
  type ScheduleValues,
  useUpdateProfile,
} from '@sportbot/api/entities/profile'
import { applyFieldErrors } from '@/shared/lib/form'
import { WEEKDAYS } from '@/shared/lib/weekdays'
import { ErrorText } from '@/shared/ui/kit/ErrorText'
import { ScreenSection } from '@/shared/ui/kit/ScreenSection'
import { SettingRow } from '@/shared/ui/kit/SettingRow'
import { TextField } from '@/shared/ui/kit/TextField'
import { Button } from '@/shared/ui/shadcn/animate-ui/components/buttons/button'
import { Switch } from '@/shared/ui/shadcn/animate-ui/components/radix/switch'
import { ToggleGroup, ToggleGroupItem } from '@/shared/ui/shadcn/toggle-group'

const DAY_FORMS: [string, string, string] = ['день', 'дня', 'дней']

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
          <ToggleGroup
            multiple
            value={field.value.map(String)}
            onValueChange={v => field.onChange(v.map(Number))}
            className='grid w-full grid-cols-7'
            aria-label='Тренировочные дни'
          >
            {WEEKDAYS.map(d => (
              <ToggleGroupItem
                key={d.value}
                value={String(d.value)}
                className='h-11 px-0'
              >
                {d.short}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        )}
      />
      <ErrorText errors={errors.trainingDays} />
      <div className='grid grid-cols-2 gap-3'>
        <TextField
          label='Утром'
          type='time'
          error={errors.morningTime}
          {...register('morningTime')}
        />
        <TextField
          label='Вечером'
          type='time'
          error={errors.eveningTime}
          {...register('eveningTime')}
        />
      </div>
      {isDirty && (
        <Button
          type='submit'
          className='w-full'
          disabled={update.isPending}
        >
          Сохранить расписание
        </Button>
      )}
    </form>
  )
}

// Переключатели сохраняются сразу, как таймеры в «Тренировке» — без кнопки формы
const BotRemindersRows = ({ profile }: { profile: Profile }) => {
  const update = useUpdateProfile()
  return (
    <div>
      <SettingRow
        title='Напоминания бота'
        hint={
          profile.questionsEnabled
            ? 'Утром спросит, будешь ли тренироваться, вечером — как прошло'
            : 'Выключены: бот сам не пишет. Тренировочный день без отметки здесь — пропуск'
        }
        htmlFor='questions'
        className='border-t-[1.5px]'
      >
        <Switch
          id='questions'
          checked={profile.questionsEnabled}
          disabled={update.isPending}
          onCheckedChange={questionsEnabled => update.mutate({ questionsEnabled })}
        />
      </SettingRow>
      {/* Повторять нечего, пока сами напоминания выключены */}
      {profile.questionsEnabled && <RemindersRow profile={profile} />}
    </div>
  )
}

const RemindersRow = ({ profile }: { profile: Profile }) => {
  const update = useUpdateProfile()
  return (
    <SettingRow
      title='Повторять'
      hint={
        profile.remindersEnabled
          ? 'Нет ответа — утреннее напоминание повторю через 2 часа, вечернее наутро'
          : 'Каждое напоминание приходит один раз'
      }
      htmlFor='reminders'
    >
      <Switch
        id='reminders'
        checked={profile.remindersEnabled}
        disabled={update.isPending}
        onCheckedChange={remindersEnabled => update.mutate({ remindersEnabled })}
      />
    </SettingRow>
  )
}

// Расписание (frontend-tz, 13.1): дни, время напоминаний бота и их повтор как в боте
export const ScheduleSection = ({ profile }: { profile: Profile }) => (
  <ScreenSection aside={`${pluralize(profile.trainingDays.length, DAY_FORMS)} в неделю`}>
    <ScheduleForm profile={profile} />
    <BotRemindersRows profile={profile} />
  </ScreenSection>
)
