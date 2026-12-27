import { UploadIcon } from 'lucide-react'

import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'

import { Text } from './Typography'

type SoftFileDropProps = {
  /** MIME-маска: 'image/*', '.json' */
  accept: string
  title: string
  hint?: ReactNode
  onFile: (file: File) => void
  className?: string
}

// Мягкий выбор одного файла: вся плитка — цель нажатия
export const SoftFileDrop = ({ accept, title, hint, onFile, className }: SoftFileDropProps) => (
  <label
    className={cn(
      'rounded-tile bg-sb-ink/6 text-sb-ink flex cursor-pointer items-center gap-3 p-4',
      'transition-transform select-none active:scale-[0.98] motion-reduce:transition-none',
      'has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-(--sb-focus,var(--sb-blue))',
      className,
    )}
  >
    <input
      type='file'
      accept={accept}
      className='sr-only'
      onChange={e => {
        const file = e.target.files?.[0]
        if (file) onFile(file)
        // Сброс, чтобы повторный выбор того же файла снова сработал
        e.target.value = ''
      }}
    />
    <span className='bg-sb-sheet flex size-11 shrink-0 items-center justify-center rounded-full'>
      <UploadIcon
        className='size-5'
        aria-hidden
      />
    </span>
    <span className='flex min-w-0 flex-col gap-1'>
      <Text
        as='span'
        className='font-medium'
      >
        {title}
      </Text>
      {hint && (
        <Text
          as='span'
          size='xs'
          className='text-sb-ink/55'
        >
          {hint}
        </Text>
      )}
    </span>
  </label>
)
