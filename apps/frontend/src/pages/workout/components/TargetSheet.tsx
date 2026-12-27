import { lastSetText, lastText, type WorkoutItem } from '@sportbot/api/entities/workout'
import { RESERVE_LABEL } from '@sportbot/api/lib/reserve'
import { type SetTarget, TARGET_ABOUT } from '@sportbot/api/lib/strength'
import { formatDate } from '@/shared/lib/format'
import { FactList, FactRow } from '@/shared/ui/kit/FactRow'
import { SheetSection } from '@/shared/ui/kit/SheetSection'
import { Poster, Text } from '@/shared/ui/kit/Typography'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'

type TargetSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  item: WorkoutItem
  target: SetTarget
}

// «Почему такая цель»: из чего она посчитана. Цель — совет, и человек должен видеть, на чём он стоит
export const TargetSheet = ({ open, onOpenChange, item, target }: TargetSheetProps) => {
  const last = lastText(item.last, item.measure, item.weightMode)
  // Цель подхода считается и от сделанного сегодня — показываем и это
  const today = lastText({ sets: item.sets }, item.measure, item.weightMode)
  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
    >
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Почему такая цель</SheetTitle>
          <SheetDescription>Совет, не требование</SheetDescription>
        </SheetHeader>
        <SheetSection className='min-h-0 gap-4 overflow-y-auto pb-6'>
          <Poster
            as='p'
            size='2xl'
            tone='primary'
            fit
            className='shrink-0 px-1 normal-case'
          >
            {lastSetText(target, item.measure, item.weightMode)}
          </Poster>
          {target.kind !== 'plan' && item.last && last && (
            <div className='bg-sb-sheet rounded-tile shrink-0 px-4'>
              <FactList>
                <FactRow
                  label={`Прошлый раз, ${formatDate(item.last.date, 'd MMMM')}`}
                  value={last}
                />
                {today && (
                  <FactRow
                    label='Сегодня'
                    value={today}
                  />
                )}
                <FactRow
                  label='План'
                  value={`${item.repsMin}–${item.repsMax} повторов`}
                />
                <FactRow
                  label='Мог ещё'
                  value={item.last.reserve ? RESERVE_LABEL[item.last.reserve] : 'не отвечал'}
                />
              </FactList>
            </div>
          )}
          <Text
            size='sm'
            className='px-1'
          >
            {TARGET_ABOUT[target.kind]}
          </Text>
          <Text
            size='xs'
            tone='muted'
            className='px-1'
          >
            Записывай столько, сколько сделал на деле: следующая цель посчитается от факта.
            {target.kind !== 'plan' &&
              !item.last?.reserve &&
              ' Ответишь на последнем подходе, сколько ещё мог сделать, — цель станет точнее.'}
          </Text>
        </SheetSection>
      </SheetContent>
    </Sheet>
  )
}
