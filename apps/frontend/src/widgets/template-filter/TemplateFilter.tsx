import { SlidersHorizontalIcon } from 'lucide-react'

import { type ReactNode, useState } from 'react'

import type { ProgramTagGroup, TagSelection } from '@sportbot/api/entities/program'
import { Chip, ChipRow } from '@/shared/ui/kit/Chip'
import { CountDot } from '@/shared/ui/kit/CountDot'
import { SearchField } from '@/shared/ui/kit/SearchField'
import { SheetSection } from '@/shared/ui/kit/SheetSection'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'

type TemplateFilterProps = {
  groups: ProgramTagGroup[]
  selection: TagSelection
  onSelectionChange: (selection: TagSelection) => void
  search: string
  onSearchChange: (search: string) => void
  /** Дополнительные фильтры шторки (источник, сортировка) — над группами тегов */
  more?: ReactNode
  /** Сколько из дополнительных фильтров включено — для счётчика на кнопке */
  moreActive?: number
  /** Сброс всего: без него в шторке нет «Сбросить» */
  onReset?: () => void
  /** Подпись главной кнопки шторки: «Показать (12)» */
  showLabel?: string
}

// Подбор программы: поиск и один ряд быстрых чипов первой группы — список сразу под ними, а не под стеной фильтров.
// Остальные группы и доп. фильтры — в шторке, счётчик на кнопке говорит, что там что-то включено.
// Внутри группы — один чип, между группами — все сразу. Поля по краям задаёт сам виджет
export const TemplateFilter = ({
  groups,
  selection,
  onSelectionChange,
  search,
  onSearchChange,
  more,
  moreActive = 0,
  onReset,
  showLabel = 'Показать',
}: TemplateFilterProps) => {
  const [open, setOpen] = useState(false)
  const [quick, ...rest] = groups
  const hidden = rest.filter(g => selection[g.code]).length + moreActive
  const withSheet = rest.length > 0 || more != null

  const pick = (groupCode: string, tagCode: string | null) => {
    const { [groupCode]: _, ...others } = selection
    onSelectionChange(tagCode === null ? others : { ...others, [groupCode]: tagCode })
  }

  const chips = (g: ProgramTagGroup) => (
    <>
      <Chip
        selected={!selection[g.code]}
        onClick={() => pick(g.code, null)}
      >
        Все
      </Chip>
      {g.tags.map(t => (
        <Chip
          key={t.code}
          selected={selection[g.code] === t.code}
          onClick={() => pick(g.code, t.code)}
        >
          {t.name}
        </Chip>
      ))}
    </>
  )

  return (
    <div className='flex min-w-0 flex-col gap-2.5'>
      <div className='px-gutter flex gap-2'>
        <SearchField
          value={search}
          onValueChange={onSearchChange}
          placeholder='Название или для кого'
          className='min-w-0 flex-1'
        />
        {withSheet && (
          <SoftButton
            variant={hidden ? 'primary' : 'tonal'}
            size='icon'
            // Высота поля поиска — кнопка стоит с ним в одну строку
            className='relative size-12'
            onClick={() => setOpen(true)}
            aria-label={hidden ? `Фильтры, включено ${hidden}` : 'Фильтры'}
          >
            <SlidersHorizontalIcon aria-hidden />
            <CountDot
              count={hidden}
              className='absolute -top-1 -right-1'
            />
          </SoftButton>
        )}
      </div>
      {quick && quick.tags.length > 0 && <ChipRow className='px-gutter'>{chips(quick)}</ChipRow>}

      {withSheet && (
        <Sheet
          open={open}
          onOpenChange={setOpen}
        >
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Фильтры</SheetTitle>
            </SheetHeader>
            <div className='min-h-0 overflow-y-auto'>
              {more}
              {groups.map(g => (
                <SheetSection
                  key={g.id}
                  title={g.name}
                >
                  <div className='flex flex-wrap gap-2'>{chips(g)}</div>
                </SheetSection>
              ))}
            </div>
            <SheetFooter className='flex-row gap-2'>
              {onReset && (
                <SoftButton
                  size='lg'
                  className='shrink-0'
                  onClick={() => {
                    onReset()
                    setOpen(false)
                  }}
                >
                  Сбросить
                </SoftButton>
              )}
              <SoftButton
                variant='primary'
                size='lg'
                className='min-w-0 flex-1'
                onClick={() => setOpen(false)}
              >
                {showLabel}
              </SoftButton>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      )}
    </div>
  )
}
