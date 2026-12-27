import { CloudOffIcon, LockIcon, type LucideIcon, RefreshCwIcon, SendIcon } from 'lucide-react'

import { env } from '@/env'
import { cn } from '@/shared/lib/utils'
import { IconBadge } from '@/shared/ui/kit/IconBadge'
import { KeyButton, KeyExternalLink } from '@/shared/ui/kit/KeyButton'
import { Rise } from '@/shared/ui/kit/Reveal'
import { Screen, StickyFooter } from '@/shared/ui/kit/Screen'
import { Text, Title } from '@/shared/ui/kit/Typography'

export type EntryErrorReason = 'outside' | 'blocked' | 'offline'

const COPY: Record<EntryErrorReason, { icon: LucideIcon; title: string; text: string }> = {
  outside: {
    icon: SendIcon,
    title: 'Открой из бота',
    text: 'Спортбот узнаёт тебя по аккаунту Telegram или MAX. Открой приложение кнопкой в чате с ботом.',
  },
  // Без подробностей — так требует ТЗ
  blocked: { icon: LockIcon, title: 'Доступ закрыт', text: '' },
  offline: {
    icon: CloudOffIcon,
    title: 'Нет связи',
    text: 'Проверь интернет. Записанные подходы не потеряются — тренировка останется открытой.',
  },
}

type EntryErrorScreenProps = { reason: EntryErrorReason; onRetry?: () => void; retrying?: boolean }

// Ошибки входа (frontend-tz, 5.3): что случилось и одно действие. Экран стоит вне оболочки, поэтому колонку держит сам
export const EntryErrorScreen = ({ reason, onRetry, retrying }: EntryErrorScreenProps) => {
  const copy = COPY[reason]
  const action =
    reason === 'outside' ? (
      <KeyExternalLink
        href={env.BOT_URL}
        icon={SendIcon}
      >
        Перейти к боту
      </KeyExternalLink>
    ) : reason === 'offline' && onRetry ? (
      <KeyButton
        icon={RefreshCwIcon}
        onClick={onRetry}
        disabled={retrying}
      >
        Повторить
      </KeyButton>
    ) : null

  return (
    <div className='sb bg-background text-sb-ink mx-auto flex min-h-svh w-full max-w-[440px] flex-col pt-(--sb-top-inset)'>
      <Screen footer={action && <StickyFooter className='block pb-[max(1rem,var(--sb-bottom-inset))]'>{action}</StickyFooter>}>
        <Rise className='px-inset flex flex-1 flex-col items-center justify-center gap-5 text-center'>
          <IconBadge
            icon={copy.icon}
            className={cn('size-20', reason === 'offline' && 'text-sb-danger')}
          />
          <Title
            as='h1'
            size='3xl'
            className='text-balance'
          >
            {copy.title}
          </Title>
          {copy.text && (
            <Text
              size='lg'
              className='text-sb-ink/70 max-w-xs text-balance'
            >
              {copy.text}
            </Text>
          )}
        </Rise>
      </Screen>
    </div>
  )
}
