import { View } from 'react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';

import { useLinkState } from '@sportbot/api/entities/link';
import { type Profile, scheduleSchema, type ScheduleValues } from '@sportbot/api/entities/profile';
import { useIsGuest } from '@/shared/api';
import { useUpdateProfile } from '@/shared/local/entities/profile';

import { applyFieldErrors } from '@/shared/lib/form';
import { ensureNotificationPermission } from '@/shared/lib/notification-permission';
import { WEEKDAYS } from '@/shared/lib/weekdays';
import { ErrorText } from '@/shared/ui/kit/ErrorText';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { MultiChoice } from '@/shared/ui/kit/MultiChoice';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { SoftSwitch } from '@/shared/ui/kit/SoftSwitch';
import { SoftDateTimeField } from '@/widgets/soft-date-field/SoftDateTimeField';

import { NotificationBanner } from './NotificationBanner';

const DAY_FORMS: [string, string, string] = ['день', 'дня', 'дней'];

const DAY_OPTIONS = WEEKDAYS.map((d) => ({ value: d.value, label: d.short }));

const ScheduleForm = ({ profile }: { profile: Profile }) => {
  const update = useUpdateProfile();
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
      {isDirty && (
        <KeyButton icon={Check} loading={update.isPending} onPress={() => void save()}>
          Сохранить расписание
        </KeyButton>
      )}
    </View>
  );
};

// Переключатели сохраняются сразу, как таймеры в «Тренировке» — без кнопки формы
const Reminders = ({ profile, viaApp }: { profile: Profile; viaApp: boolean }) => {
  const update = useUpdateProfile();
  const disabled = update.isPending;
  const toggleQuestions = (questionsEnabled: boolean) => {
    update.mutate({ questionsEnabled });
    if (viaApp && questionsEnabled) void ensureNotificationPermission();
  };
  const toggleSummary = (weeklySummaryEnabled: boolean) => update.mutate({ weeklySummaryEnabled });
  const toggleNews = (newsEnabled: boolean) => update.mutate({ newsEnabled });

  return (
    <RowGroup>
      <Row
        title={viaApp ? 'Напоминания' : 'Напоминания бота'}
        meta={
          viaApp
            ? profile.questionsEnabled
              ? 'Уведомление утром в тренировочные дни'
              : 'Выключены: уведомления не приходят'
            : profile.questionsEnabled
              ? 'Утром спросит, будешь ли тренироваться'
              : 'Выключены: бот сам не пишет. Тренировочный день без отметки здесь — пропуск'
        }
        onPress={disabled ? undefined : () => toggleQuestions(!profile.questionsEnabled)}
        trail={
          <SoftSwitch
            accessibilityLabel={viaApp ? 'Напоминания' : 'Напоминания бота'}
            checked={profile.questionsEnabled}
            disabled={disabled}
            onCheckedChange={toggleQuestions}
          />
        }
      />
      {/* Сводку шлёт только бот */}
      {!viaApp && (
        <Row
          title="Недельная сводка"
          meta={profile.weeklySummaryEnabled ? 'Бот пришлёт итоги в воскресенье вечером' : 'Выключена'}
          onPress={disabled ? undefined : () => toggleSummary(!profile.weeklySummaryEnabled)}
          trail={
            <SoftSwitch
              accessibilityLabel="Недельная сводка"
              checked={profile.weeklySummaryEnabled}
              disabled={disabled}
              onCheckedChange={toggleSummary}
            />
          }
        />
      )}
      {/* Новости тоже присылает только бот */}
      {!viaApp && (
        <Row
          title="Новости приложения"
          meta={profile.newsEnabled ? 'Бот расскажет о новых возможностях' : 'Выключены'}
          onPress={disabled ? undefined : () => toggleNews(!profile.newsEnabled)}
          trail={
            <SoftSwitch
              accessibilityLabel="Новости приложения"
              checked={profile.newsEnabled}
              disabled={disabled}
              onCheckedChange={toggleNews}
            />
          }
        />
      )}
    </RowGroup>
  );
};

// Напоминает бот, если привязан мессенджер, иначе само приложение (features/plan-reminders)
const AccountReminders = ({ profile }: { profile: Profile }) => {
  const { data } = useLinkState();
  const viaApp = !!data && data.linked.length === 0;
  return (
    <>
      {viaApp && profile.questionsEnabled && <NotificationBanner />}
      <Reminders profile={profile} viaApp={viaApp} />
    </>
  );
};

// Расписание — порт pages/me-section/components/ScheduleSection.tsx: дни и время напоминания бота
export const ScheduleSection = ({ profile, title }: { profile: Profile; title?: string }) => {
  const guest = useIsGuest();
  return (
    <SoftSection title={title} aside={`${pluralize(profile.trainingDays.length, DAY_FORMS)} в неделю`}>
      <ScheduleForm profile={profile} />
      {guest ? (
        <>
          {profile.questionsEnabled && <NotificationBanner />}
          <Reminders profile={profile} viaApp />
        </>
      ) : (
        <AccountReminders profile={profile} />
      )}
    </SoftSection>
  );
};
