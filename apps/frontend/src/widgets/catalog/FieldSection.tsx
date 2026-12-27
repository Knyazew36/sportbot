import type { ReactNode } from 'react'

import { SheetSection } from '@/shared/ui/kit/SheetSection'
import { Text } from '@/shared/ui/kit/Typography'

type FieldSectionProps = {
  title: string
  /** Короткое пояснение под заголовком: «можно пропустить» */
  hint?: ReactNode
  children: ReactNode
}

// Блок формы записи справочника
export const FieldSection = ({ title, hint, children }: FieldSectionProps) => (
  <SheetSection title={title}>
    {hint && (
      <Text
        size='sm'
        className='text-sb-ink/55 px-1'
      >
        {hint}
      </Text>
    )}
    {children}
  </SheetSection>
)
