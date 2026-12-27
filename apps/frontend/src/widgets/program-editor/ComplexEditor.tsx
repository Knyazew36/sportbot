import { zodResolver } from '@hookform/resolvers/zod'
import { Link2Icon, PlusIcon, Trash2Icon } from 'lucide-react'
import { useForm } from 'react-hook-form'

import { type ReactNode, useState } from 'react'

import {
  type ComplexExerciseValues,
  complexNameSchema,
  type ComplexNameValues,
  type ProgramComplex,
  toBlocks,
  withSupersetTarget,
} from '@sportbot/api/entities/program'
import { applyFieldErrors } from '@/shared/lib/form'
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction'
import { SectionHead } from '@/shared/ui/kit/SectionHead'
import { SoftButton, SoftLink } from '@/shared/ui/kit/SoftButton'
import { SoftFieldBox, SoftInput, SoftLabel } from '@/shared/ui/kit/SoftField'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'
import { SortableGroup } from '@/shared/ui/kit/SortableList'
import { Text } from '@/shared/ui/kit/Typography'

import { ComplexExerciseRow } from './ComplexExerciseRow'
import { ExercisePlanSheet } from './ExercisePlanSheet'
import { SupersetBlock } from './SupersetBlock'

/** Что страница комплекса умеет с ним делать: программы пользователя (frontend-tz, 10.3) и шаблоны админа (14.2) */
export type ComplexActions = {
  renameComplex: (id: number, name: string) => Promise<unknown>
  /** null — как в профиле, 0 — без разминки */
  setWarmup: (id: number, warmupMinutes: number | null) => Promise<unknown>
  /** После удаления страница уводит обратно в программу */
  deleteComplex: (id: number) => Promise<unknown>
  updateExercise: (id: number, plan: ComplexExerciseValues) => Promise<unknown>
  deleteExercise: (id: number) => void
  reorderExercises: (complexId: number, ids: number[]) => void
  ungroupExercise: (id: number) => void
  ungroupSuperset: (complexId: number, superset: number) => void
}

type ComplexEditorProps = {
  complex: ProgramComplex
  actions: ComplexActions
  /** Страница подбора упражнений в этот комплекс */
  addExerciseTo: string
  /** Блок страницы между упражнениями и удалением: варианты тренировки */
  extra?: ReactNode
  /** Строка над названием: чей это вариант */
  intro?: ReactNode
}

type ComplexNameFormProps = { complex: ProgramComplex; onRename: ComplexActions['renameComplex'] }

const ComplexNameForm = ({ complex, onRename }: ComplexNameFormProps) => {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ComplexNameValues>({
    resolver: zodResolver(complexNameSchema),
    values: { name: complex.name },
  })

  const save = handleSubmit(({ name }) => {
    if (name === complex.name) return
    return onRename(complex.id, name).catch(error => applyFieldErrors(error, setError))
  })

  return (
    <form onSubmit={save}>
      <SoftFieldBox
        label='Название тренировки'
        error={errors.name?.message}
      >
        <SoftInput
          placeholder='Например, «Ноги» или «Верх»'
          {...register('name', { onBlur: () => void save() })}
        />
      </SoftFieldBox>
    </form>
  )
}

// «Профиль», а не «Как в профиле»: пять сегментов на 375px длинную подпись не вмещают
const WARMUP = [
  { value: '0', label: 'Нет' },
  { value: '5', label: '5' },
  { value: '10', label: '10' },
  { value: '15', label: '15' },
]

type ComplexWarmupProps = { complex: ProgramComplex; onChange: ComplexActions['setWarmup'] }

const ComplexWarmup = ({ complex, onChange }: ComplexWarmupProps) => (
  <div className='flex flex-col gap-2'>
    <SoftLabel>Разминка, мин</SoftLabel>
    <SoftTabs
      ariaLabel='Разминка, мин'
      options={WARMUP}
      // null (как в профиле) выбором больше не задаётся: с «Профилем» сегменты не влезали в ширину
      value={complex.warmupMinutes === null ? '' : String(complex.warmupMinutes)}
      onValueChange={v => void onChange(complex.id, Number(v))}
      stretch
    />
  </div>
)

// Комплекс целиком: название, упражнения с планом, добавление и удаление. Каждая правка сразу уходит на сервер
export const ComplexEditor = ({ complex, actions, addExerciseTo, extra, intro }: ComplexEditorProps) => {
  // Порядок блоков под пальцем: на сервер уходит один раз, когда блок отпустили.
  // Суперсет тянется целиком, поэтому двигаем блоки, а серверу отдаём плоский список
  const [dragOrder, setDragOrder] = useState<string[] | null>(null)
  // Упражнение, открытое в шторке: план, техника и действия, не уходя из редактора
  const [openedId, setOpenedId] = useState<number | null>(null)
  const opened = complex.exercises.find(e => e.id === openedId) ?? null
  const blocks = toBlocks(complex.exercises)
  const at = new Map(dragOrder?.map((key, i) => [key, i]))
  const shown = dragOrder ? [...blocks].sort((a, b) => (at.get(a.key) ?? 0) - (at.get(b.key) ?? 0)) : blocks
  const ids = complex.exercises.map(e => e.id)

  const save = (next: number[]) => {
    if (next.some((id, i) => id !== ids[i])) actions.reorderExercises(complex.id, next)
  }

  const drop = () => {
    if (!dragOrder) return
    save(shown.flatMap(b => b.items.map(e => e.id)))
    setDragOrder(null)
  }

  // Новый порядок внутри суперсета встаёт на место его участников
  const reorderInside = (blockKey: string, inside: number[]) =>
    save(shown.flatMap(b => (b.key === blockKey ? inside : b.items.map(e => e.id))))

  return (
    <>
      <div className='px-gutter flex flex-col gap-4'>
        {intro}
        <ComplexNameForm
          complex={complex}
          onRename={actions.renameComplex}
        />
        <ComplexWarmup
          complex={complex}
          onChange={actions.setWarmup}
        />
      </div>

      <section className='flex min-w-0 flex-col gap-3'>
        <div className='flex flex-col gap-0.5'>
          <SectionHead title='Упражнения' />
          {ids.length > 1 && (
            <Text
              size='xs'
              className='text-sb-ink/55 px-5'
            >
              порядок меняется за ручку
            </Text>
          )}
        </div>
        <div className='px-gutter flex flex-col gap-2.5'>
          {ids.length ? (
            <SortableGroup
              values={shown.map(b => b.key)}
              onReorder={setDragOrder}
            >
              {shown.map(block => {
                const { superset } = block
                if (superset !== null)
                  return (
                    <SupersetBlock
                      key={block.key}
                      block={{ ...block, superset }}
                      onDrop={drop}
                      onReorder={inside => reorderInside(block.key, inside)}
                      onOpen={setOpenedId}
                      onUngroup={() => actions.ungroupSuperset(complex.id, superset)}
                      addTo={withSupersetTarget(addExerciseTo, { joinItemId: block.items[0]!.id })}
                    />
                  )
                const e = block.items[0]!
                return (
                  <ComplexExerciseRow
                    key={block.key}
                    value={block.key}
                    exercise={e}
                    onDrop={drop}
                    onOpen={() => setOpenedId(e.id)}
                  />
                )
              })}
            </SortableGroup>
          ) : (
            <Text
              size='sm'
              className='text-sb-ink/55 px-2'
            >
              Пока пусто. Добавь упражнения — у каждого задашь подходы и повторы, например 3 × 8–12.
            </Text>
          )}
          <div className='flex gap-2'>
            <SoftLink
              to={addExerciseTo}
              variant={ids.length ? 'tonal' : 'primary'}
              className='min-w-0 flex-1'
            >
              <PlusIcon aria-hidden />
              Упражнения
            </SoftLink>
            <SoftLink
              to={withSupersetTarget(addExerciseTo, { newSuperset: true })}
              className='shrink-0'
            >
              <Link2Icon aria-hidden />
              Суперсет
            </SoftLink>
          </div>
        </div>
      </section>

      {extra}

      <div className='px-gutter'>
        <ConfirmAction
          trigger={
            <SoftButton
              variant='danger'
              className='w-full'
            />
          }
          title={`Удалить «${complex.name}»?`}
          description={
            complex.variantOfId === null
              ? 'Тренировка пропадёт из очереди, её варианты встанут в очередь сами. История сохранится.'
              : 'Вариант пропадёт, основная тренировка останется. История сохранится.'
          }
          confirmLabel='Удалить'
          onConfirm={() => actions.deleteComplex(complex.id)}
        >
          <Trash2Icon aria-hidden />
          Удалить тренировку
        </ConfirmAction>
      </div>

      <ExercisePlanSheet
        exercise={opened}
        onClose={() => setOpenedId(null)}
        onPlanChange={actions.updateExercise}
        onRemove={actions.deleteExercise}
        onUngroup={actions.ungroupExercise}
        addExerciseTo={addExerciseTo}
      />
    </>
  )
}
