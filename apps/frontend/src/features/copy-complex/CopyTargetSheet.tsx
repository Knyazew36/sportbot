import { CheckIcon, SearchXIcon } from 'lucide-react'

import { useState } from 'react'

import type { ProgramListItem } from '@sportbot/api/entities/program'
import { WORKOUT_FORMS } from '@/shared/lib/plural-forms'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SearchField } from '@/shared/ui/kit/SearchField'
import { SheetSection } from '@/shared/ui/kit/SheetSection'
import { SoftEmpty } from '@/shared/ui/kit/SoftEmpty'
import { Text } from '@/shared/ui/kit/Typography'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'
import { pluralize } from '@front-cmdt/utils/pluralize'

import { SEARCH_FROM, sortTargets } from './sort-targets'

type CopyTargetSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  programs: ProgramListItem[]
  pending: boolean
  onPick: (programId: number) => void
}

// Выбор своей программы, куда скопировать тренировку. Шторка поверх состава: список во всю высоту,
// программ много — появляется поиск
export const CopyTargetSheet = ({ open, onOpenChange, programs, pending, onPick }: CopyTargetSheetProps) => {
  const [search, setSearch] = useState('')
  const shown = sortTargets(programs, search)

  return (
    <Sheet
      open={open}
      onOpenChange={next => {
        onOpenChange(next)
        if (!next) setSearch('')
      }}
    >
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Куда скопировать</SheetTitle>
          <SheetDescription>Тренировка встанет в конец очереди программы</SheetDescription>
        </SheetHeader>
        {programs.length >= SEARCH_FROM && (
          <SearchField
            value={search}
            onValueChange={setSearch}
            placeholder='Название программы'
            className='px-gutter pb-3'
          />
        )}
        <SheetSection className='min-h-0 flex-1 overflow-y-auto pb-6'>
          {shown.length === 0 ? (
            <SoftEmpty
              icon={SearchXIcon}
              title='Ничего не нашлось'
              description='Попробуй другое название.'
            />
          ) : (
            <RowGroup>
              {shown.map(p => (
                <Row
                  key={p.id}
                  title={p.name}
                  meta={pluralize(p.complexCount, WORKOUT_FORMS)}
                  disabled={pending}
                  onClick={() => onPick(p.id)}
                  chevron={false}
                  trail={
                    p.active ? (
                      <Text
                        as='span'
                        size='xs'
                        className='text-sb-blue flex items-center gap-1'
                      >
                        <CheckIcon
                          className='size-3.5'
                          aria-hidden
                        />
                        активная
                      </Text>
                    ) : undefined
                  }
                />
              ))}
            </RowGroup>
          )}
        </SheetSection>
      </SheetContent>
    </Sheet>
  )
}
