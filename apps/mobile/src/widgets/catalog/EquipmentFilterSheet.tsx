import { type Equipment, EQUIPMENT_LABEL } from '@sportbot/api/entities/catalog';
import { ChoiceGroup, ChoiceTile } from '@/shared/ui/kit/ChoiceTile';
import { Sheet } from '@/shared/ui/kit/Sheet';

import { EQUIPMENT_OPTIONS } from './equipment-options';

type EquipmentFilterSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: Equipment | 'ALL';
  onValueChange: (equipment: Equipment | 'ALL') => void;
};

// Выбор инвентаря — порт widgets/catalog/EquipmentFilterSheet.tsx: один вариант, тап сразу применяет и закрывает
export const EquipmentFilterSheet = ({ open, onOpenChange, value, onValueChange }: EquipmentFilterSheetProps) => (
  <Sheet open={open} onOpenChange={onOpenChange} title="С чем занимаешься?">
    <ChoiceGroup accessibilityLabel="Инвентарь">
      {EQUIPMENT_OPTIONS.map((o) => (
        <ChoiceTile
          key={o.value}
          title={o.value === 'ALL' ? 'Любой' : EQUIPMENT_LABEL[o.value]}
          description={o.meta}
          selected={value === o.value}
          onSelect={() => {
            onValueChange(o.value);
            onOpenChange(false);
          }}
        />
      ))}
    </ChoiceGroup>
  </Sheet>
);
