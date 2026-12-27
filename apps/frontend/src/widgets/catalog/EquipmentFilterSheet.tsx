import { type Equipment, EQUIPMENT_LABEL } from '@sportbot/api/entities/catalog'
import { ChoiceGroup, ChoiceTile } from '@/shared/ui/kit/ChoiceTile'
import { SheetSection } from '@/shared/ui/kit/SheetSection'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'

/** Инвентарь простыми словами: где и с чем делать */
const EQUIPMENT_HINT: Record<Equipment, string> = {
  BARBELL: 'гриф с блинами, в зале',
  DUMBBELL: 'можно и дома, если есть гантели',
  MACHINE: 'тренажёры и блоки в зале',
  BODYWEIGHT: 'без снарядов, где угодно',
}

const OPTIONS: { value: Equipment | 'ALL'; title: string; meta: string }[] = [
  { value: 'ALL', title: 'Любой', meta: 'показать всё' },
  ...(Object.keys(EQUIPMENT_LABEL) as Equipment[]).map(value => ({
    value,
    title: EQUIPMENT_LABEL[value],
    meta: EQUIPMENT_HINT[value],
  })),
]

type EquipmentFilterSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  value: Equipment | 'ALL'
  onValueChange: (equipment: Equipment | 'ALL') => void
}

// Выбор инвентаря: один вариант, тап сразу применяет и закрывает шторку
export const EquipmentFilterSheet = ({ open, onOpenChange, value, onValueChange }: EquipmentFilterSheetProps) => (
  <Sheet
    open={open}
    onOpenChange={onOpenChange}
  >
    <SheetContent>
      <SheetHeader>
        <SheetTitle>С чем занимаешься?</SheetTitle>
      </SheetHeader>
      <SheetSection className='min-h-0 overflow-y-auto pb-6'>
        <ChoiceGroup aria-label='Инвентарь'>
          {OPTIONS.map(o => (
            <ChoiceTile
              key={o.value}
              title={o.title}
              description={o.meta}
              selected={value === o.value}
              onSelect={() => {
                onValueChange(o.value)
                onOpenChange(false)
              }}
            />
          ))}
        </ChoiceGroup>
      </SheetSection>
    </SheetContent>
  </Sheet>
)
