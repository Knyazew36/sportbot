import { EyeIcon } from 'lucide-react'

import { formatSeconds } from '@/shared/lib/hooks/use-deadline-timer'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { StickyFooter } from '@/shared/ui/kit/Screen'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Text } from '@/shared/ui/kit/Typography'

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
  <StickyFooter className='flex flex-col items-stretch gap-2'>
    <div
      role='status'
      className='rounded-inner flex items-center gap-3 bg-(--sb-rest) px-4 py-2.5 text-black'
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
    <KeyButton flat
      tone='blue'
      onClick={onStart}
    >
      Выполнять это
    </KeyButton>
    <SoftButton
      size='lg'
      className='w-full'
      onClick={onBack}
    >
      Вернуться к своему
    </SoftButton>
  </StickyFooter>
)
