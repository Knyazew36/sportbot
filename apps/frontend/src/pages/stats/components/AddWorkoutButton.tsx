import { PlusIcon } from 'lucide-react'

import { useState } from 'react'

import { SoftButton } from '@/shared/ui/kit/SoftButton'

import { ManualWorkoutSheet } from './ManualWorkoutSheet'

// Забыл отметить тренировку в боте или приложении — добавить её в посещения задним числом
export const AddWorkoutButton = () => {
  const [open, setOpen] = useState(false)
  return (
    <div className='px-gutter'>
      <SoftButton
        variant='tonal'
        className='w-full'
        onClick={() => setOpen(true)}
      >
        <PlusIcon aria-hidden />
        Добавить тренировку вручную
      </SoftButton>
      <ManualWorkoutSheet
        open={open}
        onOpenChange={setOpen}
      />
    </div>
  )
}
