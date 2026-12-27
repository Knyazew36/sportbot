import { EXERCISE_FORMS } from '@/shared/lib/plural-forms'
import { pluralize } from '@front-cmdt/utils/pluralize'

import { LetterMark } from '@/shared/ui/kit/LetterMark'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SheetSection } from '@/shared/ui/kit/SheetSection'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'

type ComplexOption = { id: number; letter: string; title: string; count: number }

type AddToComplexSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  program: string
  complexes: ComplexOption[]
  /** Комплекс выбран: шторка закроется, когда промис выполнится */
  onPick: (complexId: number) => Promise<unknown> | void
}

// «Добавить в комплекс» из карточки упражнения: выбор комплекса активной программы (frontend-tz, 11.2).
// Об успехе говорит общий тост мутации — отдельный экран «Добавлено» в шторке не нужен
export const AddToComplexSheet = ({ open, onOpenChange, program, complexes, onPick }: AddToComplexSheetProps) => (
  <Sheet
    open={open}
    onOpenChange={onOpenChange}
  >
    <SheetContent>
      <SheetHeader>
        <SheetTitle>В какую тренировку?</SheetTitle>
        <SheetDescription>{program}</SheetDescription>
      </SheetHeader>
      <SheetSection className='min-h-0 overflow-y-auto pb-6'>
        <RowGroup>
          {complexes.map(c => (
            <Row
              key={c.id}
              lead={<LetterMark>{c.letter}</LetterMark>}
              title={c.title}
              meta={pluralize(c.count, EXERCISE_FORMS)}
              onClick={() =>
                Promise.resolve(onPick(c.id))
                  .then(() => onOpenChange(false))
                  // Ошибку уже показал общий тост — шторка остаётся на выборе
                  .catch(() => undefined)
              }
            />
          ))}
        </RowGroup>
      </SheetSection>
    </SheetContent>
  </Sheet>
)
