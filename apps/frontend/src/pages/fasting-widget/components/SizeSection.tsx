import type { ReactNode } from 'react'

import { Text, Title } from '@/shared/ui/kit/Typography'

type SizeSectionProps = { title: string; shows: string; tap: string; children: ReactNode }

export const SizeSection = ({ title, shows, tap, children }: SizeSectionProps) => (
  <section className='flex flex-col gap-4'>
    <div className='flex flex-wrap justify-center gap-4'>{children}</div>
    <div className='mx-auto flex w-full max-w-[756px] flex-col gap-1 px-2'>
      <Title
        as='h2'
        size='md'
      >
        {title}
      </Title>
      <Text
        size='sm'
        className='text-sb-ink/70'
      >
        {shows}
      </Text>
      <Text
        size='sm'
        className='text-sb-ink/55'
      >
        {tap}
      </Text>
    </div>
  </section>
)
