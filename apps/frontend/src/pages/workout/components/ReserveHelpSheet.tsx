import { RESERVE_HELP } from '@sportbot/api/lib/reserve'
import { Eyebrow, Text } from '@/shared/ui/kit/Typography'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'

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
        <Eyebrow tone='primary'>совет на следующую тренировку</Eyebrow>
      </SheetHeader>
      <div className='px-gutter flex min-h-0 flex-col gap-5 overflow-y-auto pb-6'>
        <Text size='sm'>{RESERVE_HELP.lead}</Text>
        <div className='flex flex-col gap-2'>
          <Eyebrow as='p'>Что будет с ответом</Eyebrow>
          <dl className='border-border flex flex-col border-t-[1.5px]'>
            {RESERVE_HELP.points.map(point => (
              <div
                key={point.answer}
                className='border-border grid grid-cols-[6.5rem_1fr] items-baseline gap-3 border-b-[1.5px] py-2.5'
              >
                <Text
                  as='dt'
                  size='sm'
                  className='font-medium'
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
          </dl>
        </div>
        <div className='flex flex-col gap-2'>
          <Eyebrow as='p'>Зачем</Eyebrow>
          <Text size='sm'>{RESERVE_HELP.why}</Text>
        </div>
        <Text
          size='xs'
          tone='muted'
        >
          {RESERVE_HELP.optional} {RESERVE_HELP.off}
        </Text>
      </div>
    </SheetContent>
  </Sheet>
)
