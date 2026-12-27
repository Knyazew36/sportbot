import { CircleHelpIcon, CornerDownRightIcon } from 'lucide-react'

import { useState } from 'react'

import { Text } from '@/shared/ui/kit/Typography'
import { Popover, PopoverContent, PopoverHeader, PopoverTitle, PopoverTrigger } from '@/shared/ui/shadcn/popover'

import { isVariantHintSeen, markVariantHintSeen, VARIANT_HINT_TEXT, VARIANT_HINT_TITLE } from './variant-hint'

// Строка над названием варианта: чей это вариант и подсказка, что это такое и зачем.
// При первом заходе в вариант подсказка открывается сама, дальше — по «?»
export const VariantHint = ({ baseName }: { baseName: string }) => {
  const [open, setOpen] = useState(() => !isVariantHintSeen())

  const change = (next: boolean) => {
    if (!next) markVariantHintSeen()
    setOpen(next)
  }

  return (
    <div className='flex min-w-0 items-center gap-2'>
      <CornerDownRightIcon
        className='text-sb-ink/55 size-4 shrink-0'
        aria-hidden
      />
      <Text
        size='sm'
        className='text-sb-ink/70 min-w-0 flex-1 truncate'
      >
        Вариант тренировки «{baseName}»
      </Text>
      <Popover
        open={open}
        onOpenChange={change}
      >
        <PopoverTrigger
          aria-label='Что такое вариант и зачем он нужен'
          // Зона нажатия 48 px при иконке 20 px: отрицательный отступ держит строку низкой
          className='text-sb-ink/55 -my-3.5 -mr-2 flex size-12 shrink-0 items-center justify-center rounded-full outline-none focus-visible:outline-2 focus-visible:outline-(--sb-focus,var(--sb-blue))'
        >
          <CircleHelpIcon
            className='size-5'
            aria-hidden
          />
        </PopoverTrigger>
        <PopoverContent
          align='end'
          className='rounded-tile bg-sb-sheet gap-2 shadow-lg'
        >
          <PopoverHeader>
            <PopoverTitle>{VARIANT_HINT_TITLE}</PopoverTitle>
          </PopoverHeader>
          {VARIANT_HINT_TEXT.map(line => (
            <Text
              key={line}
              size='sm'
              className='text-sb-ink/70'
            >
              {line}
            </Text>
          ))}
        </PopoverContent>
      </Popover>
    </div>
  )
}
