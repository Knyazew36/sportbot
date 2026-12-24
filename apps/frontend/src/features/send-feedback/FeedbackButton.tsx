import { ChevronRightIcon, MessageSquarePlusIcon } from 'lucide-react'

import { useState } from 'react'

import { Text } from '@/shared/ui/kit/Typography'
import { Button } from '@/shared/ui/shadcn/animate-ui/components/buttons/button'

import { FeedbackSheet } from './FeedbackSheet'

// Кнопка над разделами профиля: открывает шторку «Идея». Залита синим, чтобы выделяться среди белых билетов
export const FeedbackButton = () => {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button
        size='lg'
        className='h-auto w-full justify-start gap-4 px-5 py-3.5 text-left whitespace-normal'
        onClick={() => setOpen(true)}
      >
        <MessageSquarePlusIcon className='size-7' />
        <span className='flex min-w-0 flex-1 flex-col gap-1'>
          Есть идея?
          <Text
            as='span'
            size='xs'
          >
            Или что-то сломалось — напиши нам
          </Text>
        </span>
        <ChevronRightIcon className='size-5 opacity-60' />
      </Button>
      <FeedbackSheet
        open={open}
        onOpenChange={setOpen}
      />
    </>
  )
}
