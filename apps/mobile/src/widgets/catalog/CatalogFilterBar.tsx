import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { ChevronDown, X } from 'lucide-react-native';

import { type Equipment, EQUIPMENT_LABEL } from '@sportbot/api/entities/catalog';
import { haptic } from '@/shared/lib/haptics';
import { cn } from '@/shared/lib/utils';
import { Icon } from '@/shared/ui/kit/Icon';
import { SearchField } from '@/shared/ui/kit/SearchField';
import { Poster } from '@/shared/ui/kit/Typography';

import { musclesLabel } from './catalog-labels';
import { EquipmentFilterSheet } from './EquipmentFilterSheet';
import { MuscleFilterSheet } from './MuscleFilterSheet';
import { Pressable } from '@/shared/ui/kit/Pressable';

type CellProps = { label: string; active: boolean; divided?: boolean; onPress: () => void };

// Ячейки фильтров делят строку поровну: длинная подпись («Передние дельты») режется многоточием, а не выталкивает
// соседей. Выбранная залита «чернилами», как вкладка PosterTabs
const Cell = ({ label, active, divided, onPress }: CellProps) => {
  // На узком экране шеврон отдаёт место подписи: иначе «Инвентарь» режется рядом с ячейкой сброса
  const narrow = useWindowDimensions().width < 360;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={() => {
        haptic.tap();
        onPress();
      }}
      className={cn(
        'h-12 min-w-0 flex-1 flex-row items-center justify-between gap-2 px-3.5',
        divided && 'border-foreground border-l-[1.5px]',
        active ? 'bg-foreground' : 'bg-background active:bg-mist',
      )}
    >
      <Poster
        numberOfLines={1}
        className={cn(
          'shrink text-[16px] leading-[18px] tracking-[0.16px]',
          active ? 'text-background' : 'text-foreground',
        )}
      >
        {label}
      </Poster>
      {!narrow && <Icon as={ChevronDown} className={cn('size-4', active ? 'text-background' : 'text-foreground')} />}
    </Pressable>
  );
};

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
  /** Крестик: снять мышцы и инвентарь одним изменением */
  onReset: () => void;
  placeholder?: string;
  /** Подпись кнопки шторки мышц по черновику: «Показать 42 упражнения» */
  showLabel?: (codes: string[]) => string;
  onSearchFocus?: () => void;
  onSearchBlur?: () => void;
};

// Поиск и фильтры над справочником одним блоком в общей рамке — порт widgets/catalog/CatalogFilterBar.tsx:
// сверху название, под ним ячейки фильтров. Каждая открывает свою шторку: мышцы — с картой тела, инвентарь — с подсказками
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
    <View>
      <View className="mr-[3px] mb-[3px]">
        <View className="bg-sb-ink absolute inset-0 translate-x-[3px] translate-y-[3px]" />
        <View className="border-foreground bg-background border-[1.5px]">
          <SearchField
            value={query}
            onValueChange={onQueryChange}
            placeholder={placeholder}
            onFocus={onSearchFocus}
            onBlur={onSearchBlur}
            // Рамка у блока общая, своя у поля не нужна
            inputClassName="border-0"
          />
          <View className="border-foreground flex-row border-t-[1.5px]">
            <Cell
              label={musclesLabel(muscleCodes, names)}
              active={muscleCodes.length > 0}
              onPress={() => setOpened('muscles')}
            />
            {withEquipment && (
              <Cell
                divided
                label={equipment === 'ALL' ? 'Инвентарь' : EQUIPMENT_LABEL[equipment]}
                active={equipment !== 'ALL'}
                onPress={() => setOpened('equipment')}
              />
            )}
            {/* Сброс — ячейкой с крестиком: со словом «Сбросить» строка не влезает в узкий экран */}
            {active && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Сбросить фильтры"
                onPress={() => {
                  haptic.tap();
                  onReset();
                }}
                className="border-foreground bg-background active:bg-mist h-12 w-12 items-center justify-center border-l-[1.5px]"
              >
                <Icon as={X} className="text-foreground size-4" />
              </Pressable>
            )}
          </View>
        </View>
      </View>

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
    </View>
  );
};
