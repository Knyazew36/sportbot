import { type Profile, useUpdateProfile } from '@sportbot/api/entities/profile'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftFieldBox } from '@/shared/ui/kit/SoftField'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { SoftSwitch } from '@/shared/ui/kit/SoftSwitch'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'

const REST = [
  { value: '60', label: '1:00' },
  { value: '90', label: '1:30' },
  { value: '120', label: '2:00' },
  { value: '180', label: '3:00' },
]

const WARMUP = [
  { value: '0', label: 'Нет' },
  { value: '5', label: '5 мин' },
  { value: '10', label: '10 мин' },
  { value: '15', label: '15 мин' },
]

type SwitchRowProps = {
  id: string
  title: string
  meta: string
  checked: boolean
  disabled: boolean
  onCheckedChange: (checked: boolean) => void
}

const SwitchRow = ({ id, title, meta, ...props }: SwitchRowProps) => (
  <Row
    title={title}
    meta={meta}
    htmlFor={id}
    trail={
      <SoftSwitch
        id={id}
        {...props}
      />
    }
  />
)

// Разминка и таймер отдыха (frontend-tz, 13.2). Переключатели сохраняются сразу — отдельной кнопки нет
export const TrainingSection = ({ profile, title }: { profile: Profile; title?: string }) => {
  const update = useUpdateProfile()
  const rest = String(profile.restSeconds)
  // Значение, выставленное в боте или старой версией, тоже должно быть видно
  const custom = `${Math.floor(profile.restSeconds / 60)}:${String(profile.restSeconds % 60).padStart(2, '0')}`
  const options = REST.some(r => r.value === rest) ? REST : [...REST, { value: rest, label: custom }]
  const disabled = update.isPending

  return (
    <SoftSection title={title}>
      {/* Разминка не зависит от таймера отдыха: свой экран в начале тренировки */}
      <SoftFieldBox label='Разминка перед тренировкой'>
        <SoftTabs
          ariaLabel='Разминка перед тренировкой'
          options={WARMUP}
          value={String(profile.warmupMinutes)}
          onValueChange={v => update.mutate({ warmupMinutes: Number(v) })}
          stretch
        />
      </SoftFieldBox>
      <RowGroup>
        <SwitchRow
          id='rest-timer'
          title='Таймер отдыха'
          meta={
            profile.showRestTimer
              ? 'Показывается после каждого подхода'
              : 'Скрыт: на экране тренировки только запись подходов и секундомер'
          }
          checked={profile.showRestTimer}
          disabled={disabled}
          onCheckedChange={showRestTimer => update.mutate({ showRestTimer })}
        />
      </RowGroup>
      {/* Остальное про таймер имеет смысл, только пока он показывается */}
      {profile.showRestTimer && (
        <>
          <SoftFieldBox label='Отдых между подходами'>
            <SoftTabs
              ariaLabel='Отдых между подходами'
              options={options}
              value={rest}
              onValueChange={v => update.mutate({ restSeconds: Number(v) })}
              stretch
            />
          </SoftFieldBox>
          <RowGroup>
            <SwitchRow
              id='autostart'
              title='Автостарт таймера'
              meta='Отдых закончится — подход начнётся сам'
              checked={profile.restAutoStart}
              disabled={disabled}
              onCheckedChange={restAutoStart => update.mutate({ restAutoStart })}
            />
            <SwitchRow
              id='sound'
              title='Звук'
              meta='Когда таймер закончился'
              checked={profile.timerSound}
              disabled={disabled}
              onCheckedChange={timerSound => update.mutate({ timerSound })}
            />
            <SwitchRow
              id='vibration'
              title='Вибрация'
              meta='Когда таймер закончился'
              checked={profile.timerVibration}
              disabled={disabled}
              onCheckedChange={timerVibration => update.mutate({ timerVibration })}
            />
          </RowGroup>
        </>
      )}
      {/* От таймера не зависит: вопрос живёт в окне ввода подхода */}
      <RowGroup>
        <SwitchRow
          id='ask-reserve'
          title='Спрашивать запас повторов'
          meta='На последнем подходе упражнения: по ответу подбираем цель на следующую тренировку'
          checked={profile.askReserve}
          disabled={disabled}
          onCheckedChange={askReserve => update.mutate({ askReserve })}
        />
      </RowGroup>
    </SoftSection>
  )
}
