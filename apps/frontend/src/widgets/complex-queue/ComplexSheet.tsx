import { CalendarCheckIcon } from 'lucide-react'

import type { ReactNode } from 'react'

import { EXERCISE_FORMS } from '@/shared/lib/plural-forms'
import { pluralize } from '@front-cmdt/utils/pluralize'
import { useProfile } from '@sportbot/api/entities/profile'
import { complexLetter, type ProgramComplex } from '@sportbot/api/entities/program'
import { SheetSection } from '@/shared/ui/kit/SheetSection'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Text } from '@/shared/ui/kit/Typography'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'
import { ComplexPlanList } from '@/widgets/program-preview/ComplexPlanList'

type ComplexSheetProps = {
  /** Открытый комплекс и его место в очереди; null — шторка закрыта */
  complex: { complex: ProgramComplex; index: number } | null
  onClose: () => void
  /** Подсвеченный комплекс: для него кнопка выбора не нужна */
  activeId?: number
  /** Выбор комплекса; без него шторка только показывает состав */
  onPick?: (id: number) => void
  /** Подпись кнопки выбора: на «Сегодня» — на сегодня, в программах — следующий в очереди */
  pickLabel?: string
  /** Своё действие под составом, например «Скопировать к себе»; close закрывает шторку */
  action?: (complex: ProgramComplex, close: () => void) => ReactNode
}

// Состав комплекса из очереди: что в нём за упражнения и сколько подходов, без перехода в редактор
export const ComplexSheet = ({
  complex,
  onClose,
  activeId,
  onPick,
  pickLabel = 'Буду делать сегодня',
  action,
}: ComplexSheetProps) => {
  const c = complex?.complex
  // У комплекса без своей разминки — разминка из профиля, как на старте тренировки
  const profile = useProfile()
  const warmup = c && ((c.warmupMinutes ?? profile.data?.warmupMinutes) || null)
  return (
    <Sheet
      open={complex !== null}
      onOpenChange={open => !open && onClose()}
    >
      <SheetContent>
        {c && complex && (
          <>
            <SheetHeader>
              <SheetTitle>{c.name}</SheetTitle>
              <SheetDescription>
                Тренировка {complexLetter(complex.index)}, {pluralize(c.exercises.length, EXERCISE_FORMS)}
                {c.isNext ? ', на очереди' : ''}
              </SheetDescription>
            </SheetHeader>
            <SheetSection className='min-h-0 overflow-y-auto pb-4'>
              {c.exercises.length === 0 && !c.cardioName ? (
                <Text className='text-sb-ink/70 px-1'>
                  В тренировке пока нет упражнений — добавь их в редакторе программы.
                </Text>
              ) : (
                <ComplexPlanList
                  complex={c}
                  warmup={warmup}
                  numbered
                />
              )}
            </SheetSection>
            {action && <SheetFooter>{action(c, onClose)}</SheetFooter>}
            {!action && onPick && c.id !== activeId && (
              <SheetFooter>
                <SoftButton
                  variant='primary'
                  size='lg'
                  className='w-full'
                  onClick={() => {
                    onPick(c.id)
                    onClose()
                  }}
                >
                  <CalendarCheckIcon />
                  {pickLabel}
                </SoftButton>
              </SheetFooter>
            )}
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
