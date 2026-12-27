import { useState } from 'react';
import { View } from 'react-native';
import { X } from 'lucide-react-native';

import { type Equipment, EQUIPMENT_LABEL } from '@sportbot/api/entities/catalog';
import { Chip, ChipRow } from '@/shared/ui/kit/Chip';
import { FilterChip } from '@/shared/ui/kit/FilterChip';
import { SoftSearchField } from '@/shared/ui/kit/SoftSearchField';

import { musclesLabel } from './catalog-labels';
import { EquipmentFilterSheet } from './EquipmentFilterSheet';
import { MuscleFilterPage } from './MuscleFilterPage';

type CatalogFilterBarProps = {
  query: string;
  onQueryChange: (query: string) => void;
  muscles: readonly { code: string; name: string }[];
  /** Выбранные мышцы — коды */
  muscleCodes: readonly string[];
  onMuscleCodesChange: (codes: string[]) => void;
  /** Фильтр инвентаря есть только у упражнений — у растяжек его не передаём */
  equipment?: Equipment | 'ALL';
  onEquipmentChange?: (equipment: Equipment | 'ALL') => void;
  /** «Сбросить»: снять мышцы и инвентарь одним изменением */
  onReset: () => void;
  placeholder?: string;
  /** Подпись кнопки шторки мышц по черновику: «Показать 42 упражнения» */
  showLabel?: (codes: string[]) => string;
  onSearchFocus?: () => void;
  onSearchBlur?: () => void;
};

// Поиск и лента фильтров над справочником — порт widgets/catalog/CatalogFilterBar.tsx.
// Мышцы открываются страницей с объёмной фигурой, инвентарь — шторкой с подсказками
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
  onSearchFocus,
  onSearchBlur,
}: CatalogFilterBarProps) => {
  const [opened, setOpened] = useState<'muscles' | 'equipment' | null>(null);
  const names = Object.fromEntries(muscles.map((m) => [m.code, m.name]));
  const withEquipment = equipment !== undefined && onEquipmentChange;
  const active = muscleCodes.length > 0 || (withEquipment && equipment !== 'ALL');
  const close = (open: boolean) => !open && setOpened(null);

  return (
    <View className="gap-3">
      <SoftSearchField
        value={query}
        onValueChange={onQueryChange}
        placeholder={placeholder}
        onFocus={onSearchFocus}
        onBlur={onSearchBlur}
      />
      {/* Лента заезжает в поля экрана, чтобы прокрутка не обрезалась по краю контента */}
      <ChipRow className="-mx-gutter">
        <FilterChip
          label="Мышцы"
          value={muscleCodes.length ? musclesLabel(muscleCodes, names) : undefined}
          onPress={() => setOpened('muscles')}
        />
        {withEquipment && (
          <FilterChip
            label="Инвентарь"
            value={equipment === 'ALL' ? undefined : EQUIPMENT_LABEL[equipment]}
            onPress={() => setOpened('equipment')}
          />
        )}
        {active && (
          <Chip icon={X} onPress={onReset}>
            Сбросить
          </Chip>
        )}
      </ChipRow>

      <MuscleFilterPage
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
    </View>
  );
};
