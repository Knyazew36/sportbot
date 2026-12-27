import type { DayToday } from '@sportbot/api/entities/day'
import { EXERCISE_FORMS } from '@/shared/lib/plural-forms'
import { pluralize } from '@front-cmdt/utils/pluralize'
import { ROUTES } from '@/shared/config/paths'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftLink } from '@/shared/ui/kit/SoftButton'
import { Poster, Text } from '@/shared/ui/kit/Typography'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'

import { CheckIcon, CornerDownRightIcon } from 'lucide-react'

import { complexLetter, queueOf, variantsOf } from '@sportbot/api/entities/program'

type OtherComplexSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  programName: string | null
  complexes: DayToday['complexes']
  currentId: number
  onPick: (id: number) => void
}

// «Другой комплекс»: до начала тренировки любой комплекс активной программы вместо предложенного (frontend-tz, 8.5).
// Варианты идут сразу под своей основной тренировкой, без буквы: в очереди их нет
export const OtherComplexSheet = ({
  open,
  onOpenChange,
  programName,
  complexes,
  currentId,
  onPick,
}: OtherComplexSheetProps) => (
  <Sheet
    open={open}
    onOpenChange={onOpenChange}
  >
    <SheetContent>
      <SheetHeader>
        <SheetTitle>Другая тренировка</SheetTitle>
        <SheetDescription>
          {complexes.length ? `${programName}. Очередь продолжится с выбранного.` : 'Сначала нужна тренировка'}
        </SheetDescription>
      </SheetHeader>
      <div className='flex flex-col gap-2 px-gutter pb-6'>
        {/* Кнопку не блокируем: без объяснения непонятно, почему она не жмётся */}
        {complexes.length === 0 && (
          <>
            <Text tone='soft'>
              {programName
                ? 'В программе пока нет тренировок — добавь хотя бы одну, чтобы было что выбрать.'
                : 'Нет активной программы — выбери или собери её, чтобы было из чего выбрать тренировку.'}
            </Text>
            <SoftLink
              to={ROUTES.PROGRAMS}
              variant='primary'
              size='lg'
              className='mt-2 w-full'
            >
              К программам
            </SoftLink>
          </>
        )}
        {complexes.length > 0 && (
          <RowGroup>
            {queueOf(complexes)
              .flatMap((base, i) => [
                { c: base, letter: complexLetter(i) },
                ...variantsOf(complexes, base.id).map(c => ({ c, letter: null })),
              ])
              .map(({ c, letter }) => (
              <Row
                key={c.id}
                lead={
                  letter ? (
                    <Poster
                      as='span'
                      size='lg'
                      tone='primary'
                    >
                      {letter}
                    </Poster>
                  ) : (
                    <CornerDownRightIcon
                      className='text-sb-ink/55 size-5'
                      aria-label='вариант'
                    />
                  )
                }
                title={c.name}
                meta={`${pluralize(c.exerciseCount, EXERCISE_FORMS)}${c.isNext ? ', на очереди' : ''}`}
                current={c.id === currentId}
                trail={
                  c.id === currentId ? (
                    <CheckIcon
                      className='text-sb-blue size-5'
                      aria-label='выбрана'
                    />
                  ) : undefined
                }
                onClick={() => {
                  onPick(c.id)
                  onOpenChange(false)
                }}
              />
            ))}
          </RowGroup>
        )}
      </div>
    </SheetContent>
  </Sheet>
)
