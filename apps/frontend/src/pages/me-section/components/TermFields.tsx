import type { ComponentProps } from 'react'

import { ErrorText } from '@/shared/ui/kit/ErrorText'
import { SoftInput } from '@/shared/ui/kit/SoftField'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'

export type Term = 'date' | 'forever'

type TermFieldsProps = {
  term: Term
  onTermChange: (term: Term) => void
  /** register('endDate') формы */
  dateProps: ComponentProps<'input'>
  error?: { message?: string }
  dateLabel: string
}

// Срок «до даты» / «до отмены» — общий для паузы и ограничения по суставу
export const TermFields = ({ term, onTermChange, dateProps, error, dateLabel }: TermFieldsProps) => (
  <>
    <SoftTabs<Term>
      ariaLabel='Срок'
      options={[
        { value: 'date', label: 'До даты' },
        { value: 'forever', label: 'До отмены' },
      ]}
      value={term}
      onValueChange={onTermChange}
      stretch
    />
    {term === 'date' && (
      <SoftInput
        type='date'
        aria-label={dateLabel}
        aria-invalid={!!error}
        {...dateProps}
      />
    )}
    <ErrorText errors={error} />
  </>
)
