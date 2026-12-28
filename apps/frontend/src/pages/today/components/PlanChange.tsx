import { CalendarXIcon, ShuffleIcon } from 'lucide-react'

import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction'
import { SectionHead } from '@/shared/ui/kit/SectionHead'
import { SoftButton } from '@/shared/ui/kit/SoftButton'

type PlanChangeProps = {
  canPick: boolean
  onOpenOther: () => void
  onSkip: () => Promise<unknown>
}

// Два тихих действия в самом низу: нужны редко и не спорят с «Начать»
export const PlanChange = ({ canPick, onOpenOther, onSkip }: PlanChangeProps) => (
  <section className='flex flex-col gap-3'>
    <SectionHead title='Планы поменялись?' />
    <div className='grid grid-cols-2 gap-2.5 px-3'>
      {/* Подписи переносятся: на узком экране две кнопки в строку не влезают в одну линию */}
      <SoftButton
        className='h-auto min-h-12 min-w-0 px-3 py-2 leading-tight whitespace-normal'
        disabled={!canPick}
        onClick={onOpenOther}
      >
        <ShuffleIcon aria-hidden />
        Поменять
      </SoftButton>
      <ConfirmAction
        title='Сегодня не будешь?'
        description='Запишу пропуск. Бот про сегодняшний день больше не спросит.'
        confirmLabel='Записать пропуск'
        confirmVariant='default'
        onConfirm={onSkip}
        trigger={<SoftButton className='h-auto min-h-12 min-w-0 px-3 py-2 leading-tight whitespace-normal' />}
      >
        <CalendarXIcon aria-hidden />
        Пропущу
      </ConfirmAction>
    </div>
  </section>
)
