import { CalendarCheckIcon } from 'lucide-react'

import { type ReactNode, useState } from 'react'

import { EXERCISE_FORMS } from '@/shared/lib/plural-forms'
import { pluralize } from '@front-cmdt/utils/pluralize'
import { useProfile } from '@sportbot/api/entities/profile'
import { complexLetter, type ProgramComplex, variantLabel } from '@sportbot/api/entities/program'
import { SheetSection } from '@/shared/ui/kit/SheetSection'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'
import { Text } from '@/shared/ui/kit/Typography'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'
import { ComplexPlanList } from '@/widgets/program-preview/ComplexPlanList'

type ComplexSheetProps = {
  /** Открытый комплекс и его место в очереди; null — шторка закрыта */
  complex: { complex: ProgramComplex; index: number } | null
  /** Варианты открытого комплекса: их составы смотрят и выбирают здесь же */
  variants?: ProgramComplex[]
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
  variants = [],
  onClose: close,
  activeId,
  onPick,
  pickLabel = 'Буду делать сегодня',
  action,
}: ComplexSheetProps) => {
  // Какой состав показан: основная тренировка или один из её вариантов
  const [shownId, setShownId] = useState<number | null>(null)
  const base = complex?.complex
  const c = variants.find(v => v.id === shownId) ?? base
  const onClose = () => {
    setShownId(null)
    close()
  }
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
                {c.variantOfId === null ? 'Тренировка' : 'Вариант тренировки'} {complexLetter(complex.index)},{' '}
                {pluralize(c.exercises.length, EXERCISE_FORMS)}
                {c.isNext ? ', на очереди' : ''}
              </SheetDescription>
            </SheetHeader>
            {base && variants.length > 0 && (
              <SoftTabs
                ariaLabel='Вариант тренировки'
                size='sm'
                className='mx-gutter mb-3'
                options={[base, ...variants].map(v => ({ value: String(v.id), label: variantLabel(v, base.name) }))}
                value={String(c.id)}
                onValueChange={id => setShownId(Number(id))}
              />
            )}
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
