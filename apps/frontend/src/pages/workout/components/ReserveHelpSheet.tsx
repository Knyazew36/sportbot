import { RESERVE_HELP } from '@sportbot/api/lib/reserve'
import { FactList } from '@/shared/ui/kit/FactRow'
import { SheetSection } from '@/shared/ui/kit/SheetSection'
import { Text } from '@/shared/ui/kit/Typography'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'

type ReserveHelpSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

// Справка по «?» у вопроса о запасе: что это, зачем спрашиваем и на что влияет каждый ответ
export const ReserveHelpSheet = ({ open, onOpenChange }: ReserveHelpSheetProps) => (
  <Sheet
    open={open}
    onOpenChange={onOpenChange}
  >
    <SheetContent>
      <SheetHeader>
        <SheetTitle>{RESERVE_HELP.title}</SheetTitle>
        <SheetDescription>Совет на следующую тренировку</SheetDescription>
      </SheetHeader>
      <SheetSection className='min-h-0 gap-4 overflow-y-auto pb-6'>
        <Text
          size='sm'
          className='px-1'
        >
          {RESERVE_HELP.lead}
        </Text>
        <div className='bg-sb-sheet rounded-tile px-4'>
          <FactList>
            {RESERVE_HELP.points.map(point => (
              <div
                key={point.answer}
                className='grid grid-cols-[6.5rem_1fr] items-baseline gap-3 py-3'
              >
                <Text
                  as='dt'
                  size='sm'
                  className='font-semibold'
                >
                  {point.answer}
                </Text>
                <Text
                  as='dd'
                  size='sm'
                  tone='muted'
                >
                  {point.effect}
                </Text>
              </div>
            ))}
          </FactList>
        </div>
        <Text
          size='sm'
          className='px-1'
        >
          {RESERVE_HELP.why}
        </Text>
        <Text
          size='xs'
          tone='muted'
          className='px-1'
        >
          {RESERVE_HELP.optional} {RESERVE_HELP.off}
        </Text>
      </SheetSection>
    </SheetContent>
  </Sheet>
)
