import type { ReactNode } from 'react'

import { Rise } from '@/shared/ui/kit/Reveal'
import { Text, Title } from '@/shared/ui/kit/Typography'

type EditItemSectionProps = {
  title: string
  /** «суперсет A1» */
  aside?: string
  /** Убрать упражнение: кнопка в шапке, поэтому SoftSection с текстовым действием не подходит */
  action?: ReactNode
  children: ReactNode
}

// Упражнение прошедшей тренировки в правке: шапка с действием и подходы под ней
export const EditItemSection = ({ title, aside, action, children }: EditItemSectionProps) => (
  <Rise>
    <section className='px-gutter flex min-w-0 flex-col gap-2.5'>
      <div className='flex items-center gap-3 pl-2'>
        <div className='min-w-0 flex-1'>
          <Title
            as='h2'
            size='lg'
          >
            {title}
          </Title>
          {aside && (
            <Text
              size='xs'
              tone='muted'
              className='first-letter:uppercase'
            >
              {aside}
            </Text>
          )}
        </div>
        {action}
      </div>
      {children}
    </section>
  </Rise>
)
