import { WindIcon, XIcon } from 'lucide-react'

import { ROUTES } from '@/shared/config/paths'
import { SoftButton, SoftLink } from '@/shared/ui/kit/SoftButton'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text, Title } from '@/shared/ui/kit/Typography'

// Приглашение ведёт на страницу вакуума, а не в занятие: там техника и противопоказания.
// Тише баннера голодания — два ярких подряд спорили бы с карточкой дня
export const VacuumPromo = ({ onDismiss }: { onDismiss: () => void }) => (
  <Tile
    tone='accent'
    className='relative mx-3 flex flex-col gap-3'
  >
    <div className='flex items-center gap-3 pr-9'>
      <span className='bg-sb-blue text-sb-paper flex size-12 shrink-0 items-center justify-center rounded-full'>
        <WindIcon
          className='size-5'
          aria-hidden
        />
      </span>
      <div className='flex min-w-0 flex-col gap-0.5'>
        <Title
          as='h2'
          size='md'
        >
          Вакуум живота
        </Title>
        <Text
          size='xs'
          className='text-sb-ink/70'
        >
          Несколько коротких подходов с таймером
        </Text>
      </div>
    </div>
    <SoftLink
      to={ROUTES.VACUUM}
      variant='primary'
      size='sm'
    >
      Посмотреть
    </SoftLink>
    <SoftButton
      variant='ghost'
      size='icon-sm'
      aria-label='Скрыть баннер'
      className='absolute top-2 right-2'
      onClick={onDismiss}
    >
      <XIcon aria-hidden />
    </SoftButton>
  </Tile>
)
