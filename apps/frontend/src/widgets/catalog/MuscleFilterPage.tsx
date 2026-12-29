import { Dialog } from '@base-ui/react/dialog'
import { CheckIcon } from 'lucide-react'

import { lazy, Suspense, useState } from 'react'

import { MUSCLE_GROUPS, muscleGroupOf } from '@sportbot/api/entities/catalog'
import { Chip } from '@/shared/ui/kit/Chip'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { MultiChoice } from '@/shared/ui/kit/MultiChoice'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'
import { Text } from '@/shared/ui/kit/Typography'

// three.js и фигура грузятся только когда открыли выбор. Чанк не скачался — остаются кнопки групп
const MusclePicker3D = lazy(() =>
  import('@/widgets/muscle-body/MusclePicker3D').then(
    module => ({ default: module.MusclePicker3D }),
    (): { default: typeof import('@/widgets/muscle-body/MusclePicker3D').MusclePicker3D } => ({ default: () => <></> }),
  ),
)

type MuscleFilterPageProps = {
  /** Мышцы справочника: code и название */
  muscles: readonly { code: string; name: string }[]
  /** Выбранные мышцы — коды */
  value: readonly string[]
  onApply: (codes: string[]) => void
  /** Уйти без изменений */
  onClose: () => void
  /** Подпись кнопки по черновику выбора: «Показать 42 упражнения» */
  showLabel?: (codes: string[]) => string
}

// Фильтр по мышцам отдельной страницей: тап по объёмной фигуре или по группе, под группой — мышцы по отдельности.
// Выбрать можно несколько зон. Выбор копится в черновике и применяется кнопкой.
// Монтируется только открытой — каждый раз с новым черновиком
export const MuscleFilterPage = ({
  muscles,
  value,
  onApply,
  onClose,
  showLabel = () => 'Показать',
}: MuscleFilterPageProps) => {
  const [codes, setCodes] = useState<string[]>([...value])
  const firstGroup = value[0] ? muscleGroupOf(value[0])?.label : undefined
  const [focus, setFocus] = useState<string | undefined>(firstGroup)

  const names = Object.fromEntries(muscles.map(m => [m.code, m.name]))
  // Мышцы по отдельности — у каждой группы, где что-то выбрано, и у последней нажатой.
  // Только у последней — список пропадал, стоило нажать группу из одной мышцы («Пресс»)
  const expanded = MUSCLE_GROUPS.filter(
    g => g.codes.length > 1 && (g.label === focus || g.codes.some(c => codes.includes(c))),
  )

  const toggle = (code: string) => {
    setCodes(prev => (prev.includes(code) ? prev.filter(c => c !== code) : [...prev, code]))
    setFocus(muscleGroupOf(code)?.label)
  }

  // Группа целиком: не все выбраны — выбрать все, все — снять
  const toggleGroup = (label: string) => {
    const group = MUSCLE_GROUPS.find(g => g.label === label)
    if (!group) return
    const all = group.codes.every(c => codes.includes(c))
    setCodes(prev => (all ? prev.filter(c => !group.codes.includes(c)) : [...new Set([...prev, ...group.codes])]))
    setFocus(label)
  }

  return (
    <Dialog.Root
      open
      onOpenChange={open => !open && onClose()}
    >
      <Dialog.Portal>
        <Dialog.Popup className='sb bg-sb-paper text-sb-ink fixed inset-0 z-50 mx-auto flex max-w-[440px] flex-col overflow-y-auto pt-(--sb-top-inset) outline-none'>
          <SoftTopBar
            onBack={onClose}
            title='Какие мышцы?'
            subtitle={codes.length ? `выбрано: ${codes.length}` : 'можно несколько'}
            sticky
            // Отступ под кнопки Telegram уже у окна: прилипание отсчитывается от него, иначе отступ двойной
            className='top-0'
          />

          <div className='px-gutter flex flex-1 flex-col gap-4 py-4'>
            <Suspense fallback={<div className='h-[min(420px,52vh)] shrink-0' />}>
              <MusclePicker3D
                selected={codes}
                onToggle={toggle}
                label={`Выбор мышц на фигуре. Выбрано: ${codes.map(c => names[c] ?? c).join(', ') || 'ничего'}`}
              />
            </Suspense>

            <div
              role='group'
              aria-label='Группы мышц'
              className='grid grid-cols-3 gap-2'
            >
              {MUSCLE_GROUPS.map(g => {
                const picked = g.codes.filter(c => codes.includes(c)).length
                const all = picked === g.codes.length
                return (
                  <Chip
                    key={g.label}
                    selected={all}
                    // Выбрана часть группы — показываем сколько
                    count={picked > 0 && !all ? picked : undefined}
                    className='h-11 w-full'
                    onClick={() => toggleGroup(g.label)}
                  >
                    {g.label}
                  </Chip>
                )
              })}
            </div>

            {expanded.map(group => (
              <div
                key={group.label}
                className='flex flex-col gap-2'
              >
                <Text
                  size='sm'
                  className='text-sb-ink/55 px-1'
                >
                  {group.label} — по отдельности
                </Text>
                <MultiChoice
                  aria-label={`${group.label}: мышцы по отдельности`}
                  columns={2}
                  options={group.codes.map(code => ({ value: code, label: names[code] ?? code }))}
                  value={codes}
                  onChange={next => {
                    // Нажата всегда одна мышца: находим, какая изменилась, чтобы раскрыть её группу
                    const changed = group.codes.find(c => next.includes(c) !== codes.includes(c))
                    if (changed) toggle(changed)
                  }}
                />
              </div>
            ))}

            {!focus && (
              <Text
                size='sm'
                className='text-sb-ink/55 px-1'
              >
                Нажимай на мышцы на фигуре или выбирай группы.
              </Text>
            )}
          </div>

          <div className='bg-sb-paper px-gutter sticky bottom-0 flex items-start gap-2 pt-3 pb-[max(0.75rem,var(--sb-bottom-inset))]'>
            {codes.length > 0 && (
              <SoftButton
                size='lg'
                className='h-16'
                // Сброс сразу применяется и закрывает страницу — «Показать» после него лишний шаг
                onClick={() => onApply([])}
              >
                Сбросить
              </SoftButton>
            )}
            <KeyButton
              icon={CheckIcon}
              className='min-w-0 flex-1'
              onClick={() => onApply(codes)}
            >
              {showLabel(codes)}
            </KeyButton>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
