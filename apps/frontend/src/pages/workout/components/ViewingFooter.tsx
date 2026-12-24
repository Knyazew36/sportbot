import { EyeIcon } from 'lucide-react'

import { formatSeconds } from '@/shared/lib/hooks/use-deadline-timer'
import { StickyFooter } from '@/shared/ui/kit/Screen'
import { Text } from '@/shared/ui/kit/Typography'
import { Button } from '@/shared/ui/shadcn/animate-ui/components/buttons/button'

type ViewingFooterProps = {
  /** Что сейчас выполняется */
  working: string
  /** Отдых идёт и свёрнут: остаток, чтобы не потерять его из виду; null — отдыха нет */
  restLeft: number | null
  onStart: () => void
  onBack: () => void
}

// Низ экрана в просмотре: яркая плашка, что подход не идёт, и два выхода
export const ViewingFooter = ({ working, restLeft, onStart, onBack }: ViewingFooterProps) => (
  <StickyFooter className='flex flex-col items-stretch gap-3'>
    <div
      role='status'
      className='border-foreground flex items-center gap-3 border-[1.5px] bg-(--sb-rest) px-3 py-2 text-black'
    >
      <EyeIcon className='size-5 shrink-0' />
      <Text
        size='xs'
        className='min-w-0'
      >
        <b>Только просмотр.</b> Выполняете: {working}
        {restLeft !== null && restLeft > 0 && `. Отдых ${formatSeconds(restLeft)}`}
      </Text>
    </div>
    <Button
      size='lg'
      className='w-full'
      onClick={onStart}
    >
      Выполнять это
    </Button>
    <Button
      variant='outline'
      size='lg'
      className='w-full'
      onClick={onBack}
    >
      Вернуться к своему
    </Button>
  </StickyFooter>
)
