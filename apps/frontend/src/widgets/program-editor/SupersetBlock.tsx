import { PlusIcon, Unlink2Icon } from 'lucide-react'

import { useState } from 'react'

import { type ExerciseBlock, type ProgramExercise, supersetLetter } from '@sportbot/api/entities/program'
import { SoftButton, SoftLink } from '@/shared/ui/kit/SoftButton'
import { SortableGroup, SortableItem } from '@/shared/ui/kit/SortableList'
import { Text } from '@/shared/ui/kit/Typography'

import { arrangeBy } from './arrange'
import { ComplexExerciseRow } from './ComplexExerciseRow'

type SupersetBlockProps = {
  block: ExerciseBlock<ProgramExercise> & { superset: number }
  onDrop: () => void
  /** Новый порядок участников внутри суперсета */
  onReorder: (ids: number[]) => void
  /** Шторка участника */
  onOpen: (id: number) => void
  onUngroup: () => void
  /** Подбор упражнений, которые встанут в этот суперсет */
  addTo: string
}

// Суперсет в редакторе: общий блок, участники строками внутри. Делаются по кругу, отдых после круга
export const SupersetBlock = ({ block, onDrop, onReorder, onOpen, onUngroup, addTo }: SupersetBlockProps) => {
  const letter = supersetLetter(block.superset)
  // Порядок под пальцем: на сервер уходит один раз, когда строку отпустили
  const [dragOrder, setDragOrder] = useState<number[] | null>(null)
  const shown = arrangeBy(block.items, dragOrder ?? undefined)

  const dropRow = () => {
    if (!dragOrder) return
    if (dragOrder.some((id, i) => id !== block.items[i]?.id)) onReorder(dragOrder)
    setDragOrder(null)
  }

  return (
    <SortableItem
      value={block.key}
      onDrop={onDrop}
      handleLabel={`Перетащить суперсет ${letter}`}
      below={
        <div className='flex flex-col gap-2 px-2 pb-2'>
          <SortableGroup
            nested
            values={shown.map(e => e.id)}
            onReorder={setDragOrder}
          >
            {shown.map((e, i) => (
              <ComplexExerciseRow
                key={e.id}
                value={e.id}
                exercise={e}
                label={`${letter}${i + 1}`}
                onDrop={dropRow}
                onOpen={() => onOpen(e.id)}
              />
            ))}
          </SortableGroup>
          <SoftLink
            to={addTo}
            variant='tonal'
            size='sm'
            aria-label={`Добавить упражнение в суперсет ${letter}`}
          >
            <PlusIcon aria-hidden />
            Добавить в суперсет
          </SoftLink>
        </div>
      }
    >
      <div className='flex min-h-16 items-center gap-3 py-2 pr-3'>
        <div className='min-w-0 flex-1'>
          <Text
            size='lg'
            className='font-medium'
          >
            Суперсет {letter}
          </Text>
          <Text
            size='xs'
            className='text-sb-ink/55'
          >
            по кругу, отдых после круга
          </Text>
        </div>
        <SoftButton
          size='icon-sm'
          aria-label={`Разгруппировать суперсет ${letter}`}
          onClick={onUngroup}
        >
          <Unlink2Icon aria-hidden />
        </SoftButton>
      </div>
    </SortableItem>
  )
}
