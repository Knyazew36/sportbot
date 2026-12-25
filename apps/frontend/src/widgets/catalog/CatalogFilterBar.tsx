import { type Equipment, EQUIPMENT_LABEL, MUSCLE_GROUPS } from '@sportbot/api/entities/catalog'
import { ChevronDownIcon, XIcon } from 'lucide-react'

import { useState } from 'react'

import { cn } from '@/shared/lib/utils'
import { haptic } from '@/shared/miniapp'
import { SearchField } from '@/shared/ui/kit/SearchField'

import { EquipmentFilterSheet } from './EquipmentFilterSheet'
import { MuscleFilterSheet } from './MuscleFilterSheet'

// Ячейки фильтров делят строку поровну: длинная подпись («Передние дельты») режется многоточием, а не выталкивает соседей.
// Выбранная залита «чернилами», как вкладка PosterTabs
const cell = (active: boolean) =>
  cn(
    'sb-poster flex h-12 min-w-0 flex-1 items-center justify-between gap-2 px-3.5 text-[16px] tracking-[0.01em] outline-none select-none',
    'focus-visible:ring-ring focus-visible:ring-4 focus-visible:ring-inset [&_svg]:size-4 [&_svg]:shrink-0',
    active ? 'bg-foreground text-background' : 'bg-background text-foreground active:hatch',
  )

/** Подпись ячейки мышц: одна группа целиком — её название, одна мышца — её, иначе счётчик */
const musclesLabel = (codes: readonly string[], names: Record<string, string>) => {
  if (codes.length === 0) return 'Мышцы'
  const group = MUSCLE_GROUPS.find(g => g.codes.length === codes.length && g.codes.every(c => codes.includes(c)))
  if (group) return group.label
  if (codes.length === 1) return names[codes[0]!] ?? 'Мышцы · 1'
  return `Мышцы · ${codes.length}`
}

type CatalogFilterBarProps = {
  query: string
  onQueryChange: (query: string) => void
  muscles: readonly { code: string; name: string }[]
  /** Выбранные мышцы — коды */
  muscleCodes: readonly string[]
  onMuscleCodesChange: (codes: string[]) => void
  /** Фильтр инвентаря есть только у упражнений — у растяжек его не передаём */
  equipment?: Equipment | 'ALL'
  onEquipmentChange?: (equipment: Equipment | 'ALL') => void
  /** Крестик: снять мышцы и инвентарь одним изменением. Двумя подряд второе затирало бы первое в адресе */
  onReset: () => void
  placeholder?: string
  /** Подпись кнопки шторки мышц по черновику: «Показать 42 упражнения» */
  showLabel?: (codes: string[]) => string
}

// Поиск и фильтры над справочником одним блоком в общей рамке: сверху название, под ним ячейки фильтров.
// Каждая открывает свою шторку: мышцы — с картой тела, инвентарь — с подсказками
export const CatalogFilterBar = ({
  query,
  onQueryChange,
  muscles,
  muscleCodes,
  onMuscleCodesChange,
  equipment,
  onEquipmentChange,
  onReset,
  placeholder = 'Название упражнения',
  showLabel,
}: CatalogFilterBarProps) => {
  const [opened, setOpened] = useState<'muscles' | 'equipment' | null>(null)
  const names = Object.fromEntries(muscles.map(m => [m.code, m.name]))
  const withEquipment = equipment !== undefined && onEquipmentChange
  const active = muscleCodes.length > 0 || (withEquipment && equipment !== 'ALL')
  const close = (open: boolean) => !open && setOpened(null)

  const open = (sheet: 'muscles' | 'equipment') => {
    haptic.tap()
    setOpened(sheet)
  }

  return (
    <div>
      <div className='border-foreground mr-[3px] mb-[3px] border-[1.5px] shadow-[3px_3px_0_var(--sb-ink)]'>
        <SearchField
          value={query}
          onValueChange={onQueryChange}
          placeholder={placeholder}
          // Рамка у блока общая, своя у поля не нужна; фокус показываем внутренней обводкой
          className='[&_input]:border-0 [&_input:focus-visible]:shadow-[inset_0_0_0_2px_var(--sb-blue)]'
        />
        <div className='border-foreground divide-foreground flex divide-x-[1.5px] border-t-[1.5px]'>
          <button
            type='button'
            aria-haspopup='dialog'
            className={cell(muscleCodes.length > 0)}
            onClick={() => open('muscles')}
          >
            <span className='truncate'>{musclesLabel(muscleCodes, names)}</span>
            <ChevronDownIcon className='max-[359px]:hidden' />
          </button>
          {withEquipment && (
            <button
              type='button'
              aria-haspopup='dialog'
              className={cell(equipment !== 'ALL')}
              onClick={() => open('equipment')}
            >
              <span className='truncate'>{equipment === 'ALL' ? 'Инвентарь' : EQUIPMENT_LABEL[equipment]}</span>
              <ChevronDownIcon className='max-[359px]:hidden' />
            </button>
          )}
          {/* Сброс — ячейкой с крестиком: со словом «Сбросить» строка не влезала в 320px */}
          {active && (
            <button
              type='button'
              className={cn(cell(false), 'w-12 flex-none justify-center px-0')}
              aria-label='Сбросить фильтры'
              onClick={() => {
                haptic.tap()
                onReset()
              }}
            >
              <XIcon />
            </button>
          )}
        </div>
      </div>

      <MuscleFilterSheet
        open={opened === 'muscles'}
        onOpenChange={close}
        muscles={muscles}
        value={muscleCodes}
        onApply={onMuscleCodesChange}
        showLabel={showLabel}
      />
      {withEquipment && (
        <EquipmentFilterSheet
          open={opened === 'equipment'}
          onOpenChange={close}
          value={equipment}
          onValueChange={onEquipmentChange}
        />
      )}
    </div>
  )
}
