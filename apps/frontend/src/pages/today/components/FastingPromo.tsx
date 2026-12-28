import { UtensilsIcon, XIcon } from 'lucide-react'

import { ROUTES } from '@/shared/config/paths'
import { HeroIconButton } from '@/shared/ui/kit/HeroCard'
import { SoftLink } from '@/shared/ui/kit/SoftButton'
import { Text, Title } from '@/shared/ui/kit/Typography'

// Маленький круг суток: дуга 16 часов наполняется от 20:00 — тот же образ, что на экране настройки
const PromoDial = () => (
  <span className='relative flex size-[76px] shrink-0 items-center justify-center'>
    <svg
      viewBox='0 0 76 76'
      className='absolute inset-0 size-full rotate-[210deg]'
      aria-hidden
    >
      <circle
        cx={38}
        cy={38}
        r={31}
        fill='none'
        stroke='currentColor'
        strokeOpacity={0.25}
        strokeWidth={9}
      />
      <circle
        cx={38}
        cy={38}
        r={31}
        fill='none'
        stroke='currentColor'
        strokeWidth={9}
        strokeLinecap='round'
        pathLength={100}
        strokeDasharray='67 100'
        className='sb-fast-arc'
      />
    </svg>
    <UtensilsIcon
      className='size-6'
      strokeWidth={2.2}
      aria-hidden
    />
  </span>
)

// Баннер голодания на главной: свой цвет, живая дуга и блик, чтобы его не пролистали.
// Закрывается крестиком и больше не появляется
export const FastingPromo = ({ onDismiss }: { onDismiss: () => void }) => (
  <section
    aria-label='Интервальное голодание'
    className='sb-fast-scope bg-sb-blue sb-fast-glow text-sb-paper rounded-hero relative mx-3 flex flex-col gap-4 overflow-hidden p-5 [--sb-focus:var(--sb-paper)]'
  >
    <span
      aria-hidden
      className='sb-live-sheen pointer-events-none absolute inset-y-0 left-0 w-1/2 motion-reduce:hidden'
    />
    <div className='relative flex items-center gap-4 pr-9'>
      <PromoDial />
      <div className='flex min-w-0 flex-col gap-1'>
        <Title
          as='h2'
          size='lg'
        >
          Интервальное голодание
        </Title>
        <Text
          size='sm'
          className='opacity-80'
        >
          Окно еды по часам, напоминания и серия
        </Text>
      </div>
    </div>
    <SoftLink
      to={ROUTES.FASTING_SETUP}
      variant='paper'
      size='lg'
      className='relative'
    >
      Настроить
    </SoftLink>
    <HeroIconButton
      icon={XIcon}
      aria-label='Скрыть баннер'
      className='absolute top-3 right-3 size-9'
      onClick={onDismiss}
    />
  </section>
)
