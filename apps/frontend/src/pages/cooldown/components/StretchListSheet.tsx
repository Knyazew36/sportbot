import { PlusIcon } from 'lucide-react'

import type { CooldownStretch } from '@sportbot/api/entities/workout'
import { toAssetUrl } from '@/shared/api'
import { RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'
import { CatalogRow } from '@/widgets/catalog/CatalogRow'

type StretchListSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  main: CooldownStretch[]
  optional: CooldownStretch[]
  minutes: number
  current: number | null
  done: ReadonlySet<number>
  onPick: (index: number) => void
  /** Тап по строке — карточка растяжки поверх списка */
  onOpen: (stretch: CooldownStretch) => void
  onAdd: () => void
  onFinish: () => void
}

// Вся заминка разом (frontend-tz, 9.2): из любого места можно перейти к любой растяжке
export const StretchListSheet = ({
  open,
  onOpenChange,
  main,
  optional,
  minutes,
  current,
  done,
  onPick,
  onOpen,
  onAdd,
  onFinish,
}: StretchListSheetProps) => {
  const blocks = [
    { title: 'Основной блок', list: main, offset: 0 },
    { title: 'Если есть время', list: optional, offset: main.length },
  ].filter(b => b.list.length)

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
    >
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Вся заминка</SheetTitle>
          <SheetDescription>Ещё ~{minutes} мин</SheetDescription>
        </SheetHeader>
        <div className='px-gutter flex min-h-0 flex-col gap-4 overflow-y-auto pb-4'>
          {blocks.map(block => (
            <RowGroup
              key={block.title}
              title={block.title}
              className='shrink-0'
            >
              {block.list.map((s, i) => {
                const index = block.offset + i
                return (
                  <CatalogRow
                    key={s.id}
                    name={s.name}
                    imageUrl={toAssetUrl(s.imageUrl) ?? null}
                    meta={`${s.muscles}, ${s.holdSeconds} с${s.perSide ? ' × 2' : ''}`}
                    selected={index === current}
                    onClick={() => onOpen(s)}
                    trail={
                      <SoftButton
                        variant={index === current ? 'primary' : 'tonal'}
                        className='px-4'
                        onClick={() => {
                          onPick(index)
                          onOpenChange(false)
                        }}
                      >
                        {index === current ? 'Сейчас' : done.has(s.id) ? 'Ещё раз' : 'Перейти'}
                      </SoftButton>
                    }
                  />
                )
              })}
            </RowGroup>
          ))}
        </div>
        <div className='px-gutter grid grid-cols-2 gap-2 pt-1 pb-5'>
          {/* Заминка не влияет на засчитывание — выйти можно в любой момент без подтверждения */}
          <SoftButton
            size='lg'
            onClick={onFinish}
          >
            Завершить
          </SoftButton>
          <SoftButton
            variant='primary'
            size='lg'
            onClick={onAdd}
          >
            <PlusIcon aria-hidden />
            Добавить
          </SoftButton>
        </div>
      </SheetContent>
    </Sheet>
  )
}
