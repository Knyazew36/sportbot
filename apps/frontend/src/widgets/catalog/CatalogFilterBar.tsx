import { pluralize } from '@front-cmdt/utils/pluralize'

import { type Equipment, EQUIPMENT_LABEL, MUSCLE_GROUPS } from '@sportbot/api/entities/catalog'
import { XIcon } from 'lucide-react'

import { useState } from 'react'

import { Chip, ChipRow } from '@/shared/ui/kit/Chip'
import { FilterChip } from '@/shared/ui/kit/FilterChip'
import { SearchField } from '@/shared/ui/kit/SearchField'

import { EquipmentFilterSheet } from './EquipmentFilterSheet'
import { MuscleFilterPage } from './MuscleFilterPage'
import { useMusclePage } from './use-muscle-page'

/** Подпись чипа мышц: одна группа целиком — её название, одна мышца — её, иначе счётчик */
const musclesLabel = (codes: readonly string[], names: Record<string, string>) => {
  if (codes.length === 0) return undefined
  const group = MUSCLE_GROUPS.find(g => g.codes.length === codes.length && g.codes.every(c => codes.includes(c)))
  if (group) return group.label
  const single = codes.length === 1 ? names[codes[0]!] : undefined
  return single ?? pluralize(codes.length, ['мышца', 'мышцы', 'мышц'])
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
  /** «Сбросить»: снять мышцы и инвентарь одним изменением. Двумя подряд второе затирало бы первое в адресе */
  onReset: () => void
  placeholder?: string
  /** Подпись кнопки страницы мышц по черновику: «Показать 42 упражнения» */
  showLabel?: (codes: string[]) => string
}

// Поиск и лента фильтров над справочником. Мышцы открываются страницей с объёмной фигурой,
// инвентарь — шторкой с подсказками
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
  const [equipmentOpen, setEquipmentOpen] = useState(false)
  const musclePage = useMusclePage(onMuscleCodesChange)
  const names = Object.fromEntries(muscles.map(m => [m.code, m.name]))
  const withEquipment = equipment !== undefined && onEquipmentChange
  const active = muscleCodes.length > 0 || (withEquipment && equipment !== 'ALL')

  return (
    <div className='flex min-w-0 flex-col gap-3'>
      <SearchField
        value={query}
        onValueChange={onQueryChange}
        placeholder={placeholder}
      />
      {/* Лента заезжает в поля экрана, чтобы прокрутка не обрезалась по краю контента */}
      <ChipRow className='-mx-gutter scroll-px-3 px-3'>
        <FilterChip
          label='Мышцы'
          value={musclesLabel(muscleCodes, names)}
          onClick={musclePage.open}
        />
        {withEquipment && (
          <FilterChip
            label='Инвентарь'
            value={equipment === 'ALL' ? undefined : EQUIPMENT_LABEL[equipment]}
            onClick={() => setEquipmentOpen(true)}
          />
        )}
        {active && (
          <Chip
            icon={XIcon}
            onClick={onReset}
          >
            Сбросить
          </Chip>
        )}
      </ChipRow>

      {musclePage.opened && (
        <MuscleFilterPage
          muscles={muscles}
          value={muscleCodes}
          onApply={musclePage.apply}
          onClose={musclePage.close}
          showLabel={showLabel}
        />
      )}
      {withEquipment && (
        <EquipmentFilterSheet
          open={equipmentOpen}
          onOpenChange={setEquipmentOpen}
          value={equipment}
          onValueChange={onEquipmentChange}
        />
      )}
    </div>
  )
}
