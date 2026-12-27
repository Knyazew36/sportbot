import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'

import { Rise } from './Reveal'
import { SectionHead } from './SectionHead'
import { Text } from './Typography'

type SoftSectionProps = {
  /** Без заголовка: единственный блок экрана, название уже в шапке */
  title?: string
  /** Приглушённое пояснение справа от заголовка: период, единицы, счётчик */
  aside?: ReactNode
  /** Что значат цифры блока */
  note?: ReactNode
  /** Плитки и списки: поля экрана секция задаёт сама */
  children: ReactNode
  className?: string
}

// Секция ленты: заголовок, строка пояснения и плитки под ними. Участвует во входной анимации Screen
export const SoftSection = ({ title, aside, note, children, className }: SoftSectionProps) => (
  <Rise className={className}>
    <section className='flex min-w-0 flex-col gap-2.5'>
      {title ? (
        <SectionHead
          title={title}
          aside={aside}
        />
      ) : (
        aside && (
          <Text
            size='xs'
            className='text-sb-ink/55 px-inset'
          >
            {aside}
          </Text>
        )
      )}
      {note && (
        <Text
          size='xs'
          className='text-sb-ink/55 px-inset'
        >
          {note}
        </Text>
      )}
      <div className={cn('px-gutter flex min-w-0 flex-col gap-2')}>{children}</div>
    </section>
  </Rise>
)
