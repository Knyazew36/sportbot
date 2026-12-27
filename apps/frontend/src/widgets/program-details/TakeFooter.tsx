import { ArrowRightIcon, PlusIcon } from 'lucide-react'

import type { Program } from '@sportbot/api/entities/program'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { KeyButton, KeyLink } from '@/shared/ui/kit/KeyButton'
import { StickyFooter } from '@/shared/ui/kit/Screen'
import { SoftButton } from '@/shared/ui/kit/SoftButton'

type TakeFooterProps = {
  program: Program
  onTake: () => void
  pending: boolean
}

// «Взять программу» под чужой программой: из каталога и по ссылке «Поделиться»
export const TakeFooter = ({ program, onTake, pending }: TakeFooterProps) => {
  if (program.mine)
    return (
      // Своя программа: брать копию у себя незачем — открываем её редактор
      <StickyFooter>
        <KeyLink
          to={buildPath(ROUTES.PROGRAM, { programId: program.id })}
          icon={ArrowRightIcon}
        >
          Открыть мою
        </KeyLink>
      </StickyFooter>
    )

  if (program.takenProgramId == null)
    return (
      <StickyFooter>
        <KeyButton
          icon={PlusIcon}
          disabled={pending}
          onClick={onTake}
        >
          Взять программу
        </KeyButton>
      </StickyFooter>
    )

  return (
    // Уже взята — главное «Открыть»; второй экземпляр берут осознанно. Обе в одну строку от 375px
    <StickyFooter className='flex-nowrap'>
      <KeyLink
        to={buildPath(ROUTES.PROGRAM, { programId: program.takenProgramId })}
        icon={ArrowRightIcon}
        className='min-w-0 flex-1 pr-3'
      >
        Открыть мою
      </KeyLink>
      <SoftButton
        size='lg'
        className='mb-1.5 h-16 shrink-0 px-4'
        disabled={pending}
        onClick={onTake}
      >
        <PlusIcon />
        Ещё раз
      </SoftButton>
    </StickyFooter>
  )
}
