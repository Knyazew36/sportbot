import { PlusIcon, StretchHorizontalIcon, DumbbellIcon } from 'lucide-react'
import { useState } from 'react'

import type { CatalogKind } from '@sportbot/api/entities/catalog'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SheetSection } from '@/shared/ui/kit/SheetSection'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'

type NewEntryButtonProps = {
  onCreate: (kind: CatalogKind) => void
}

// «Мои записи»: одна кнопка «Добавить», что создать — выбираем в шторке
export const NewEntryButton = ({ onCreate }: NewEntryButtonProps) => {
  const [choosing, setChoosing] = useState(false)

  const pick = (kind: CatalogKind) => {
    setChoosing(false)
    onCreate(kind)
  }

  return (
    <>
      <SoftButton
        variant='tonal'
        size='lg'
        className='w-full'
        onClick={() => setChoosing(true)}
      >
        <PlusIcon aria-hidden />
        Добавить
      </SoftButton>
      <Sheet
        open={choosing}
        onOpenChange={setChoosing}
      >
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Что добавить?</SheetTitle>
          </SheetHeader>
          <SheetSection className='pb-6'>
            <RowGroup>
              <Row
                icon={DumbbellIcon}
                title='Упражнение'
                onClick={() => pick('exercise')}
              />
              <Row
                icon={StretchHorizontalIcon}
                title='Растяжку'
                onClick={() => pick('stretch')}
              />
            </RowGroup>
          </SheetSection>
        </SheetContent>
      </Sheet>
    </>
  )
}
