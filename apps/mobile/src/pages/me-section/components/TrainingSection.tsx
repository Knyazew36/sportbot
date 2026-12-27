import { type Profile } from '@sportbot/api/entities/profile';
import { useUpdateProfile } from '@/shared/local/entities/profile';

import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftFieldBox } from '@/shared/ui/kit/SoftField';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { SoftSwitch } from '@/shared/ui/kit/SoftSwitch';
import { SoftTabs } from '@/shared/ui/kit/SoftTabs';

import { REST_OPTIONS, restLabel, WARMUP_OPTIONS } from '../model/options';

type SwitchRowProps = {
  title: string;
  meta: string;
  checked: boolean;
  disabled: boolean;
  onCheckedChange: (checked: boolean) => void;
};

// Нажимается вся строка, а не только тумблер
const SwitchRow = ({ title, meta, checked, disabled, onCheckedChange }: SwitchRowProps) => (
  <Row
    title={title}
    meta={meta}
    onPress={disabled ? undefined : () => onCheckedChange(!checked)}
    trail={<SoftSwitch accessibilityLabel={title} checked={checked} disabled={disabled} onCheckedChange={onCheckedChange} />}
  />
);

// Разминка и таймер отдыха — порт pages/me-section/components/TrainingSection.tsx.
// Переключатели сохраняются сразу — отдельной кнопки нет
export const TrainingSection = ({ profile, title }: { profile: Profile; title?: string }) => {
  const update = useUpdateProfile();
  const rest = String(profile.restSeconds);
  // Значение, выставленное в боте или старой версией, тоже должно быть видно
  const options = REST_OPTIONS.some((r) => r.value === rest)
    ? REST_OPTIONS
    : [...REST_OPTIONS, { value: rest, label: restLabel(profile.restSeconds) }];
  const disabled = update.isPending;

  return (
    <SoftSection title={title}>
      {/* Разминка не зависит от таймера отдыха: свой экран в начале тренировки */}
      <SoftFieldBox label="Разминка перед тренировкой">
        <SoftTabs
          ariaLabel="Разминка перед тренировкой"
          options={WARMUP_OPTIONS}
          value={String(profile.warmupMinutes)}
          onValueChange={(v) => update.mutate({ warmupMinutes: Number(v) })}
          stretch
        />
      </SoftFieldBox>
      <RowGroup>
        <SwitchRow
          title="Таймер отдыха"
          meta={
            profile.showRestTimer
              ? 'Показывается после каждого подхода'
              : 'Скрыт: на экране тренировки только запись подходов и секундомер'
          }
          checked={profile.showRestTimer}
          disabled={disabled}
          onCheckedChange={(showRestTimer) => update.mutate({ showRestTimer })}
        />
      </RowGroup>
      {/* Остальное про таймер имеет смысл, только пока он показывается */}
      {profile.showRestTimer && (
        <>
          <SoftFieldBox label="Отдых между подходами">
            <SoftTabs
              ariaLabel="Отдых между подходами"
              options={options}
              value={rest}
              onValueChange={(v) => update.mutate({ restSeconds: Number(v) })}
              stretch
            />
          </SoftFieldBox>
          <RowGroup>
            <SwitchRow
              title="Автостарт таймера"
              meta="Отдых пойдёт сам после записи подхода"
              checked={profile.restAutoStart}
              disabled={disabled}
              onCheckedChange={(restAutoStart) => update.mutate({ restAutoStart })}
            />
            <SwitchRow
              title="Звук"
              meta="Когда таймер закончился"
              checked={profile.timerSound}
              disabled={disabled}
              onCheckedChange={(timerSound) => update.mutate({ timerSound })}
            />
            <SwitchRow
              title="Вибрация"
              meta="Когда таймер закончился"
              checked={profile.timerVibration}
              disabled={disabled}
              onCheckedChange={(timerVibration) => update.mutate({ timerVibration })}
            />
          </RowGroup>
        </>
      )}
      {/* От таймера не зависит: вопрос живёт в окне ввода подхода */}
      <RowGroup>
        <SwitchRow
          title="Спрашивать запас повторов"
          meta="На последнем подходе упражнения: по ответу подбираем цель на следующую тренировку"
          checked={profile.askReserve}
          disabled={disabled}
          onCheckedChange={(askReserve) => update.mutate({ askReserve })}
        />
      </RowGroup>
    </SoftSection>
  );
};
