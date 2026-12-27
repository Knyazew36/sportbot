import { CircleSlashIcon, CloudOffIcon, LockIcon, type LucideIcon } from 'lucide-react'

import { cn } from '@/shared/lib/utils'
import { Skeleton } from '@/shared/ui/shadcn/skeleton'
import { Text, Title } from '@/shared/ui/kit/Typography'

import { EmptyState } from './EmptyState'

type StateCopy = {
  title: string
  description: React.ReactNode
  action?: React.ReactNode
}

export type ViewState = 'loading' | 'empty' | 'error' | 'denied'

type StateViewProps = {
  state: ViewState
  empty?: StateCopy
  error?: StateCopy & { lastSuccess?: string }
  denied?: StateCopy
  // Форма скелета повторяет структуру экрана, а не абстрактный спиннер
  skeleton?: 'list' | 'cards' | 'grid' | 'record'
  className?: string
}

const EMPTY_DEFAULT: StateCopy = {
  title: 'Пока пусто',
  description: 'Здесь появятся записи, как только они будут созданы.',
}

const DEFAULTS: Record<'error' | 'denied', StateCopy & { icon: LucideIcon }> = {
  error: {
    icon: CloudOffIcon,
    title: 'Не удалось загрузить',
    description: 'Данные не получены — повторите попытку.',
  },
  denied: {
    icon: LockIcon,
    title: 'Нет доступа',
    description: 'У вашей роли нет права на этот раздел. Содержимое скрыто. Обратитесь к владельцу организации.',
  },
}

const SkeletonShape = ({ kind }: { kind: NonNullable<StateViewProps['skeleton']> }) => {
  if (kind === 'cards' || kind === 'grid') {
    return (
      <div className={cn('grid gap-4', kind === 'grid' ? 'md:grid-cols-3' : 'md:grid-cols-2')}>
        {Array.from({ length: kind === 'grid' ? 6 : 4 }, (_, i) => (
          <div
            key={i}
            className='rounded-card bg-card flex flex-col gap-4 p-6'
          >
            <Skeleton className='h-5 w-1/3 rounded-full' />
            <Skeleton className='h-4 w-2/3 rounded-full' />
            <Skeleton className='h-16 w-full' />
          </div>
        ))}
      </div>
    )
  }
  if (kind === 'record') {
    return (
      <div className='flex flex-col gap-4'>
        <div className='rounded-card bg-card flex flex-col gap-4 p-6'>
          <Skeleton className='h-4 w-24 rounded-full' />
          <Skeleton className='h-10 w-1/2' />
          <div className='grid grid-cols-2 gap-4 md:grid-cols-4'>
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton
                key={i}
                className='h-10'
              />
            ))}
          </div>
        </div>
        <div className='grid gap-4 md:grid-cols-3'>
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton
              key={i}
              className='bg-card h-28 rounded-3xl'
            />
          ))}
        </div>
      </div>
    )
  }
  return (
    <div className='rounded-card bg-card flex flex-col gap-1 p-4'>
      {Array.from({ length: 6 }, (_, i) => (
        <div
          key={i}
          className='flex items-center gap-4 rounded-3xl p-3'
        >
          <Skeleton className='size-10 rounded-full' />
          <div className='flex flex-1 flex-col gap-2'>
            <Skeleton className='h-4 w-1/3 rounded-full' />
            <Skeleton className='h-3 w-1/2 rounded-full' />
          </div>
          <Skeleton className='h-7 w-24 rounded-full' />
        </div>
      ))}
    </div>
  )
}

export const StateView = ({ state, empty, error, denied, skeleton = 'list', className }: StateViewProps) => {
  if (state === 'loading') {
    return (
      <div
        className={className}
        aria-busy='true'
        aria-label='Загрузка'
      >
        <SkeletonShape kind={skeleton} />
      </div>
    )
  }

  if (state === 'empty') {
    const copy = { ...EMPTY_DEFAULT, ...empty }
    return (
      <EmptyState
        title={copy.title}
        description={copy.description}
        action={copy.action}
        className={className}
      />
    )
  }

  const copy = { ...DEFAULTS[state], ...{ error, denied }[state] }
  const Icon = DEFAULTS[state].icon
  const lastSuccess = state === 'error' ? error?.lastSuccess : undefined

  return (
    <div
      role={state === 'error' ? 'alert' : undefined}
      className={cn(
        'rounded-card flex flex-col items-start gap-6 p-6 md:flex-row md:items-center md:p-10',
        state === 'denied' ? 'bg-foreground text-background' : 'bg-card',
        className,
      )}
    >
      <div
        className={cn(
          'flex size-16 shrink-0 items-center justify-center rounded-full',
          state === 'error' && 'bg-attention text-black',
          state === 'denied' && 'bg-background/10',
        )}
      >
        <Icon
          className='size-7'
          aria-hidden
        />
      </div>
      <div className='flex min-w-0 flex-1 flex-col gap-2'>
        <Text as='span' size='2xs' className='text-smoke'>
          {state === 'error' && 'Состояние · ошибка получения'}
          {state === 'denied' && 'Состояние · нет права'}
        </Text>
        <Title
          as='h2'
          size='xl'
        >
          {copy.title}
        </Title>
        <p className={cn('text-body-sm max-w-xl', state === 'denied' ? 'text-smoke' : 'text-slate')}>
          {copy.description}
        </p>
        {lastSuccess && (
          <Text as='span' size='2xs' className='text-slate mt-1 inline-flex items-center gap-1.5'>
            <CircleSlashIcon
              className='size-3'
              aria-hidden
            />
            Последние данные: {lastSuccess}
          </Text>
        )}
      </div>
      {copy.action && <div className='flex shrink-0 flex-wrap gap-2'>{copy.action}</div>}
    </div>
  )
}
