import { type ComponentProps, type ReactNode, useContext, useId } from 'react'

import { cn } from '@/shared/lib/utils'

import { softControlClass, SoftFieldContext, softFieldClass } from './soft-field'
import { Text } from './Typography'

// Обводка на обёртке: поле вместе со значками по краям выглядит одним блоком
const BOX = cn(
  softFieldClass,
  'flex items-center',
  'has-[input:focus-visible,textarea:focus-visible]:outline-2',
  'has-[[aria-invalid=true]]:outline-sb-danger! has-[[aria-invalid=true]]:outline-2',
)

type SoftInputProps = ComponentProps<'input'> & {
  /** Значок слева: лупа */
  lead?: ReactNode
  /** Справа: очистка, единица измерения */
  trail?: ReactNode
}

// Однострочное поле. ref и нативные props уходят в <input> (register из react-hook-form), className — на обёртку
export const SoftInput = ({ lead, trail, className, id, ...props }: SoftInputProps) => {
  const field = useContext(SoftFieldContext)
  return (
    <div className={cn(BOX, 'h-14', className)}>
      {lead && <span className='text-sb-ink/55 flex shrink-0 pl-4 [&_svg]:size-4.5'>{lead}</span>}
      <input
        id={id ?? field.id}
        aria-invalid={field.invalid || undefined}
        aria-describedby={field.describedBy}
        className={cn(
          softControlClass,
          'h-full flex-1 [&::-webkit-search-cancel-button]:appearance-none',
          lead && 'pl-3',
        )}
        {...props}
      />
      {trail && <span className='text-sb-ink/55 flex shrink-0 items-center pr-2.5 [&_svg]:size-4.5'>{trail}</span>}
    </div>
  )
}

// Многострочное поле
export const SoftTextarea = ({ className, id, ...props }: ComponentProps<'textarea'>) => {
  const field = useContext(SoftFieldContext)
  return (
    <div className={cn(BOX, className)}>
      <textarea
        id={id ?? field.id}
        aria-invalid={field.invalid || undefined}
        aria-describedby={field.describedBy}
        className={cn(softControlClass, 'field-sizing-content min-h-28 w-full resize-none py-3')}
        {...props}
      />
    </div>
  )
}

// Подпись над полем обычным регистром
export const SoftLabel = ({ children, className, ...props }: ComponentProps<'label'>) => (
  <label
    className={cn('text-sb-ink block px-1', className)}
    {...props}
  >
    <Text
      as='span'
      size='sm'
      className='font-medium'
    >
      {children}
    </Text>
  </label>
)

type SoftFieldBoxProps = {
  label: string
  hint?: string
  error?: string
  /** Свой id контрола, если поле — не SoftInput и не SoftTextarea */
  htmlFor?: string
  children: ReactNode
  className?: string
}

// Подпись, поле и подсказка или ошибка под ним; SoftInput внутри связывается с ними сам
export const SoftFieldBox = ({ label, hint, error, htmlFor, children, className }: SoftFieldBoxProps) => {
  const auto = useId()
  const id = htmlFor ?? auto
  const note = error || hint
  const noteId = `${auto}note`
  return (
    <div className={cn('flex min-w-0 flex-col gap-2', className)}>
      <SoftLabel htmlFor={id}>{label}</SoftLabel>
      <SoftFieldContext value={{ id, describedBy: note ? noteId : undefined, invalid: Boolean(error) }}>
        {children}
      </SoftFieldContext>
      {note && (
        <Text
          id={noteId}
          size='xs'
          role={error ? 'alert' : undefined}
          className={cn('px-1', error ? 'text-sb-danger' : 'text-sb-ink/55')}
        >
          {note}
        </Text>
      )}
    </div>
  )
}
