import { View } from 'react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';

import { type Profile, scheduleSchema, type ScheduleValues } from '@sportbot/api/entities/profile';
import { useIsGuest } from '@/shared/api';
import { useUpdateProfile } from '@/shared/local/entities/profile';

import { applyFieldErrors } from '@/shared/lib/form';
import { WEEKDAYS } from '@/shared/lib/weekdays';
import { ErrorText } from '@/shared/ui/kit/ErrorText';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { MultiChoice } from '@/shared/ui/kit/MultiChoice';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { SoftSwitch } from '@/shared/ui/kit/SoftSwitch';
import { SoftDateTimeField } from '@/widgets/soft-date-field/SoftDateTimeField';

const DAY_FORMS: [string, string, string] = ['день', 'дня', 'дней'];

const DAY_OPTIONS = WEEKDAYS.map((d) => ({ value: d.value, label: d.short }));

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
        render={({ field }) => (
          <MultiChoice
            accessibilityLabel="Тренировочные дни"
            columns={7}
            options={DAY_OPTIONS}
            value={field.value}
            onChange={(days) => field.onChange([...days].sort())}
          />
        )}
      />
      <ErrorText errors={errors.trainingDays} />
      {/* Время — это время напоминаний бота: гостю их слать некуда */}
      {!guest && (
        <View className="flex-row gap-2">
          <View className="flex-1">
            <Controller
              control={control}
              name="morningTime"
              render={({ field }) => (
                <SoftDateTimeField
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
                <SoftDateTimeField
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
        <KeyButton icon={Check} loading={update.isPending} onPress={() => void save()}>
          Сохранить расписание
        </KeyButton>
      )}
    </View>
  );
};

// Переключатели сохраняются сразу, как таймеры в «Тренировке» — без кнопки формы
const BotReminders = ({ profile }: { profile: Profile }) => {
  const update = useUpdateProfile();
  const disabled = update.isPending;
  const toggleQuestions = (questionsEnabled: boolean) => update.mutate({ questionsEnabled });
  const toggleReminders = (remindersEnabled: boolean) => update.mutate({ remindersEnabled });

  return (
    <RowGroup>
      <Row
        title="Напоминания бота"
        meta={
          profile.questionsEnabled
            ? 'Утром спросит, будешь ли тренироваться, вечером — как прошло'
            : 'Выключены: бот сам не пишет. Тренировочный день без отметки здесь — пропуск'
        }
        onPress={disabled ? undefined : () => toggleQuestions(!profile.questionsEnabled)}
        trail={
          <SoftSwitch
            accessibilityLabel="Напоминания бота"
            checked={profile.questionsEnabled}
            disabled={disabled}
            onCheckedChange={toggleQuestions}
          />
        }
      />
      {/* Повторять нечего, пока сами напоминания выключены */}
      {profile.questionsEnabled && (
        <Row
          title="Повторять"
          meta={
            profile.remindersEnabled
              ? 'Нет ответа — утреннее напоминание повторю через 2 часа, вечернее наутро'
              : 'Каждое напоминание приходит один раз'
          }
          onPress={disabled ? undefined : () => toggleReminders(!profile.remindersEnabled)}
          trail={
            <SoftSwitch
              accessibilityLabel="Повторять"
              checked={profile.remindersEnabled}
              disabled={disabled}
              onCheckedChange={toggleReminders}
            />
          }
        />
      )}
    </RowGroup>
  );
};

// Расписание — порт pages/me-section/components/ScheduleSection.tsx: дни, время напоминаний бота и их повтор
export const ScheduleSection = ({ profile, title }: { profile: Profile; title?: string }) => {
  const guest = useIsGuest();
  return (
    <SoftSection title={title} aside={`${pluralize(profile.trainingDays.length, DAY_FORMS)} в неделю`}>
      <ScheduleForm profile={profile} />
      {!guest && <BotReminders profile={profile} />}
    </SoftSection>
  );
};
