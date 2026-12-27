import { PlusIcon } from 'lucide-react'
import { useNavigate } from 'react-router'

import { useState } from 'react'

import {
  complexLetter,
  type ProgramComplex,
  queueOf,
  variantsOf,
  withVariantsOrder,
} from '@sportbot/api/entities/program'
import { SectionHead } from '@/shared/ui/kit/SectionHead'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SortableGroup } from '@/shared/ui/kit/SortableList'
import { Text } from '@/shared/ui/kit/Typography'

import { arrangeBy } from './arrange'
import { ProgramComplexRow } from './ProgramComplexRow'

/** Что список умеет делать с комплексами: программы пользователя (frontend-tz, 10.3) и шаблоны админа (14.2) */
export type ComplexListActions = {
  /** Возвращает комплексы после добавления: в новый сразу переходим собирать упражнения */
  addComplex: (name: string) => Promise<{ complexes: { id: number }[] }>
  reorderComplexes: (ids: number[]) => void
}

type ProgramComplexListProps = {
  complexes: ProgramComplex[]
  actions: ComplexListActions
  /** Страница комплекса: название и упражнения */
  complexTo: (complexId: number) => string
  /** Пока сохраняется добавление — кнопка неактивна */
  adding?: boolean
  /** Номер блока старого редактора: передаёт админка, здесь не показывается */
  index?: number
}

// Тренировки программы (комплексы в коде) в порядке очереди: перетаскивание за ручку и добавление.
// Состав комплекса правится на его странице — здесь только очередь, чтобы экран не был перегружен.
// Варианты в очереди не стоят: строка основной тренировки показывает их число, сами они — на её странице
export const ProgramComplexList = ({ complexes, actions, complexTo, adding }: ProgramComplexListProps) => {
  const navigate = useNavigate()
  // Порядок под пальцем: на сервер уходит один раз, когда строку отпустили
  const [dragOrder, setDragOrder] = useState<number[] | null>(null)
  const queue = queueOf(complexes)
  const shown = arrangeBy(queue, dragOrder ?? undefined)

  const drop = () => {
    if (!dragOrder) return
    const changed = dragOrder.some((id, i) => id !== queue[i]?.id)
    // Сервер ждёт порядок всех комплексов программы: варианты едут за своим основным
    if (changed) actions.reorderComplexes(withVariantsOrder(complexes, dragOrder))
    setDragOrder(null)
  }

  const addComplex = () =>
    actions
      .addComplex(`Тренировка ${complexLetter(queue.length)}`)
      .then(program => {
        const created = program.complexes.at(-1)
        if (created) navigate(complexTo(created.id))
      })
      // Ошибку уже показал общий тост
      .catch(() => undefined)

  return (
    <section className='flex min-w-0 flex-col gap-3'>
      <div className='flex flex-col gap-0.5'>
        <SectionHead title='Тренировки' />
        {queue.length > 1 && (
          <Text
            size='xs'
            className='text-sb-ink/55 px-5'
          >
            идут по очереди, тяни за ручку
          </Text>
        )}
      </div>
      <div className='px-gutter flex flex-col gap-2.5'>
        {shown.length === 0 && (
          <Text
            size='sm'
            className='text-sb-ink/55 px-2'
          >
            Тренировка — набор упражнений на один день. Бот выдаёт их по очереди: A, B, C — и снова A
          </Text>
        )}
        {shown.length > 0 && (
          <SortableGroup
            values={shown.map(c => c.id)}
            onReorder={setDragOrder}
          >
            {shown.map((c, i) => (
              <ProgramComplexRow
                key={c.id}
                complex={c}
                index={i}
                variantCount={variantsOf(complexes, c.id).length}
                to={complexTo(c.id)}
                onDrop={drop}
              />
            ))}
          </SortableGroup>
        )}
        <SoftButton
          variant={shown.length ? 'tonal' : 'primary'}
          className='w-full'
          disabled={adding}
          onClick={() => void addComplex()}
        >
          <PlusIcon aria-hidden />
          {shown.length ? 'Добавить тренировку' : 'Добавить первую тренировку'}
        </SoftButton>
      </div>
    </section>
  )
}
