import { View } from 'react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';

import { type Profile, scheduleSchema, type ScheduleValues } from '@sportbot/api/entities/profile';
import { useIsGuest } from '@/shared/api';
import { useUpdateProfile } from '@/shared/local/entities/profile';

import { applyFieldErrors } from '@/shared/lib/form';
import { Button } from '@/shared/ui/kit/Button';
import { DateTimeField } from '@/shared/ui/kit/DateTimeField';
import { ErrorText } from '@/shared/ui/kit/ErrorText';
import { ScreenSection } from '@/shared/ui/kit/ScreenSection';
import { SettingRow } from '@/shared/ui/kit/SettingRow';
import { Switch } from '@/shared/ui/kit/Switch';
import { WeekdayPicker } from '@/shared/ui/kit/WeekdayPicker';

const DAY_FORMS: [string, string, string] = ['день', 'дня', 'дней'];

const ScheduleForm = ({ profile }: { profile: Profile }) => {
  const update = useUpdateProfile();
  const guest = useIsGuest();
  const {
    control,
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
  });

  const save = handleSubmit((values) => update.mutateAsync(values).catch((error) => applyFieldErrors(error, setError)));

  return (
    <View className="gap-4">
      <Controller
        control={control}
        name="trainingDays"
        render={({ field }) => <WeekdayPicker value={field.value} onValueChange={field.onChange} />}
      />
      <ErrorText errors={errors.trainingDays} />
      {/* Время — это время напоминаний бота: гостю их слать некуда */}
      {!guest && (
        <View className="flex-row gap-3">
          <View className="flex-1">
            <Controller
              control={control}
              name="morningTime"
              render={({ field }) => (
                <DateTimeField
                  mode="time"
                  label="Утром"
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.morningTime}
                />
              )}
            />
          </View>
          <View className="flex-1">
            <Controller
              control={control}
              name="eveningTime"
              render={({ field }) => (
                <DateTimeField
                  mode="time"
                  label="Вечером"
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.eveningTime}
                />
              )}
            />
          </View>
        </View>
      )}
      {isDirty && (
        <Button block loading={update.isPending} onPress={() => void save()}>
          Сохранить расписание
        </Button>
      )}
    </View>
  );
};

// Переключатели сохраняются сразу, как таймеры в «Тренировке» — без кнопки формы
const BotRemindersRows = ({ profile }: { profile: Profile }) => {
  const update = useUpdateProfile();
  return (
    <View>
      <SettingRow
        title="Напоминания бота"
        hint={
          profile.questionsEnabled
            ? 'Утром спросит, будешь ли тренироваться, вечером — как прошло'
            : 'Выключены: бот сам не пишет. Тренировочный день без отметки здесь — пропуск'
        }
        className="border-t-[1.5px]"
      >
        <Switch
          accessibilityLabel="Напоминания бота"
          value={profile.questionsEnabled}
          disabled={update.isPending}
          onValueChange={(questionsEnabled) => update.mutate({ questionsEnabled })}
        />
      </SettingRow>
      {/* Повторять нечего, пока сами напоминания выключены */}
      {profile.questionsEnabled && (
        <SettingRow
          title="Повторять"
          hint={
            profile.remindersEnabled
              ? 'Нет ответа — утреннее напоминание повторю через 2 часа, вечернее наутро'
              : 'Каждое напоминание приходит один раз'
          }
        >
          <Switch
            accessibilityLabel="Повторять"
            value={profile.remindersEnabled}
            disabled={update.isPending}
            onValueChange={(remindersEnabled) => update.mutate({ remindersEnabled })}
          />
        </SettingRow>
      )}
    </View>
  );
};

// Расписание — порт pages/me-section/components/ScheduleSection.tsx: дни, время напоминаний бота и их повтор
export const ScheduleSection = ({ profile }: { profile: Profile }) => {
  const guest = useIsGuest();
  return (
    <ScreenSection aside={`${pluralize(profile.trainingDays.length, DAY_FORMS)} в неделю`} className="gap-5">
      <ScheduleForm profile={profile} />
      {!guest && <BotRemindersRows profile={profile} />}
    </ScreenSection>
  );
};
