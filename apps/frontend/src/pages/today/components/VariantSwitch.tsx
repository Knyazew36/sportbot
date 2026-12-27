import type { DayToday } from '@sportbot/api/entities/day'
import { variantGroupOf, variantLabel } from '@sportbot/api/entities/program'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'

type VariantSwitchProps = {
  complexes: DayToday['complexes']
  currentId: number
  onPick: (id: number) => void
  disabled?: boolean
}

// Варианты тренировки дня: основная и её запасные составы. Выбор действует на сегодня,
// в следующий раз очередь снова предложит основную
export const VariantSwitch = ({ complexes, currentId, onPick, disabled }: VariantSwitchProps) => {
  const group = variantGroupOf(complexes, currentId)
  const base = group.find(c => c.variantOfId === null)
  if (group.length < 2 || !base) return null

  return (
    <SoftTabs
      ariaLabel='Вариант тренировки'
      size='sm'
      className='px-gutter'
      options={group.map(c => ({ value: String(c.id), label: variantLabel(c, base.name) }))}
      value={String(currentId)}
      onValueChange={id => !disabled && onPick(Number(id))}
    />
  )
}
