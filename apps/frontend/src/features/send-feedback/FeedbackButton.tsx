import { MessageSquarePlusIcon } from 'lucide-react'

import { useState } from 'react'

import { NavTile } from '@/shared/ui/kit/NavTile'

import { FeedbackSheet } from './FeedbackSheet'

// Плитка над разделами профиля: открывает шторку «Идея». Единственный синий акцент экрана
export const FeedbackButton = () => {
  const [open, setOpen] = useState(false)

  return (
    <>
      <NavTile
        layout='row'
        marked
        icon={MessageSquarePlusIcon}
        title='Есть идея?'
        summary='Или что-то сломалось — напиши нам'
        onClick={() => setOpen(true)}
      />
      <FeedbackSheet
        open={open}
        onOpenChange={setOpen}
      />
    </>
  )
}
