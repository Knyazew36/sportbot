import {
  lastSetHint,
  lastSetText,
  restText,
  weightText,
  type WorkoutItem,
  type WorkoutSet,
} from '@sportbot/api/entities/workout'
import { clockText, isTimed, type Measure } from '@sportbot/api/lib/measure'
import { pairPrefix, type WeightMode } from '@sportbot/api/lib/weight-mode'
import type { ReactNode } from 'react'

import { ArrowDownIcon, ArrowUpIcon, ClockIcon, PencilIcon, PlusIcon } from 'lucide-react'

import { cn } from '@/shared/lib/utils'
import { Rise } from '@/shared/ui/kit/Reveal'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Poster, Text, Title, Unit } from '@/shared/ui/kit/Typography'

type SetListProps = {
  item: WorkoutItem
  /** Мера нужна шторке правки: у упражнения на время правится время */
  onEdit: (editing: { set: WorkoutSet; measure: Measure; weightMode: WeightMode }) => void
  /** Идущая тренировка: подсказка, с чего начать. В прошедшей подход добавляется формой под списком */
  live?: boolean
  /** Записать подход без таймера; нет — кнопки под списком нет */
  onAdd?: () => void
  /** Своя шапка списка вместо «Подходы» */
  heading?: ReactNode
}

type SetDetailsProps = {
  item: WorkoutItem
  set: WorkoutSet
}

type SetRestProps = SetDetailsProps & {
  live: boolean
}

// Строка между плитками: отдых идёт между подходами, а не внутри них
const SetRest = ({ item, set, live }: SetRestProps) => {
  const rest = set.restBeforeSeconds
  // В прошедшей тренировке «прошлый раз» может оказаться ей самой — сравниваем только в идущей
  const previous = live ? (lastSetHint(item.last, set.number)?.restBeforeSeconds ?? null) : null
  if (rest === null && previous === null) return null
  const target = rest === null ? null : set.restTargetSeconds
  const over = rest !== null && target !== null && rest > target
  return (
    <div
      data-rest
      className='flex'
    >
      {/* Линия от номера к номеру: подходы читаются одной цепочкой. Над первым подходом соединять не с чем */}
      <div className='flex w-14 shrink-0 justify-center'>
        <div className='bg-sb-ink/10 w-[3px] rounded-full in-[li:first-child]:hidden' />
      </div>
      <div className='flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 px-1 py-2.5'>
        <Text
          as='span'
          size='xs'
          tone='muted'
        >
          Отдых
        </Text>
        {rest !== null && (
          <Poster
            as='span'
            size='xs'
            tone={over ? 'danger' : 'inherit'}
            className='tabular-nums'
          >
            {restText(rest)}
          </Poster>
        )}
        {target !== null && (
          <Text
            as='span'
            size='xs'
            tone='muted'
            className='tabular-nums'
          >
            план {restText(target)}
          </Text>
        )}
        {previous !== null && (
          <Text
            as='span'
            size='xs'
            tone='muted'
            className='tabular-nums'
          >
            было {restText(previous)}
          </Text>
        )}
      </div>
    </div>
  )
}

type SetCompareProps = {
  now: number
  before: number
  /** Значение прошлого раза строкой */
  text: string
}

// Значение прошлого раза под текущим. Стрелка — куда сдвинулись; без изменений её нет
const SetCompare = ({ now, before, text }: SetCompareProps) => (
  <div className='flex min-w-0 items-center gap-1'>
    <Text
      size='xs'
      tone='muted'
      className='truncate tabular-nums'
    >
      было {text}
    </Text>
    {now > before && (
      <ArrowUpIcon
        className='text-positive size-3.5 shrink-0'
        strokeWidth={3}
        aria-label='больше, чем в прошлый раз'
      />
    )}
    {now < before && (
      <ArrowDownIcon
        className='text-destructive size-3.5 shrink-0'
        strokeWidth={3}
        aria-label='меньше, чем в прошлый раз'
      />
    )}
  </div>
)

// Тот же подход в прошлый раз — вторым рядом сетки, под своими колонками
const SetPrevious = ({ item, set }: SetDetailsProps) => {
  const previous = lastSetHint(item.last, set.number)
  if (!previous) return null
  if (isTimed(item.measure)) {
    return (
      <SetCompare
        now={set.reps}
        before={previous.reps}
        text={lastSetText(previous, item.measure)}
      />
    )
  }
  return (
    <>
      <SetCompare
        now={set.weight}
        before={previous.weight}
        text={previous.weight === 0 ? 'свой вес' : `${pairPrefix(item.weightMode)}${weightText(previous.weight)} кг`}
      />
      <SetCompare
        now={set.reps}
        before={previous.reps}
        text={`${previous.reps} раз`}
      />
    </>
  )
}

// Подвал плитки: сколько длился подход.
// У упражнения на время длительность и есть главное значение плитки — второй раз не повторяем
const SetDuration = ({ item, set }: SetDetailsProps) => {
  if (isTimed(item.measure) || set.workSeconds === null) return null
  return (
    <div className='border-sb-ink/8 mr-3 flex items-baseline gap-3 border-t py-2'>
      <Text
        as='span'
        size='xs'
        tone='muted'
      >
        Работа
      </Text>
      <Poster
        as='span'
        size='xs'
        className='tabular-nums'
      >
        {clockText(set.workSeconds)}
      </Poster>
    </div>
  )
}

// Время подхода одной тихой строкой: справка, а не второй ряд цифр. Отдых — тот, что был перед этим подходом
const setTiming = (item: WorkoutItem, set: WorkoutSet) => {
  const rest = set.restBeforeSeconds
  const target = rest === null ? null : set.restTargetSeconds
  const work = isTimed(item.measure) ? null : set.workSeconds
  return {
    work: work === null ? null : `работа ${clockText(work)}`,
    rest: rest === null ? null : `отдых ${restText(rest)}${target === null ? '' : ` из ${restText(target)}`}`,
    over: rest !== null && target !== null && rest > target,
  }
}

type SetRowsProps = Pick<SetListProps, 'item' | 'onEdit'>

// Подходы идущей тренировки — строками в одной плитке, как упражнения в списке: журнал, а не россыпь.
// Крупное на экране одно — следующий подход; сделанное читается строкой «вес × повторы».
// Последний подход сверху: только что записанное видно без прокрутки, правка рядом
const LiveSets = ({ item, onEdit }: SetRowsProps) => {
  const timed = isTimed(item.measure)
  return (
    <RowGroup>
      {[...item.sets].reverse().map(set => {
        const timing = setTiming(item, set)
        return (
          <Row
            // У подхода из очереди серверного id ещё нет
            key={set.clientId ?? set.id}
            lead={
              <Poster
                as='span'
                size='sm'
                className='text-sb-ink/40'
              >
                {set.number}
              </Poster>
            }
            title={
              <Poster
                as='span'
                size='md'
                numeric={timed}
                className='normal-case'
              >
                {timed ? (
                  clockText(set.reps)
                ) : (
                  <>
                    {/* Крупно — введённое число, «2×» мелко: рекорд и правка идут по весу одного */}
                    {set.weight > 0 && item.weightMode === 'PAIR' && <Unit className='mr-1 ml-0'>2×</Unit>}
                    {weightText(set.weight)}
                    {set.weight > 0 && <Unit>кг</Unit>}
                    <span className='text-foreground/35 mx-2'>×</span>
                    {set.reps}
                  </>
                )}
                <Unit>{timed ? 'мин:с' : item.weightMode === 'PER_SIDE' ? 'раз ×2' : 'раз'}</Unit>
                {/* Тихая метка вместо бейджа: подход сохранён на телефоне и уйдёт, когда появится сеть */}
                {set.pending && (
                  <ClockIcon
                    className='text-muted-foreground ml-1.5 inline size-3.5 align-baseline'
                    aria-label='ждёт отправки'
                  />
                )}
              </Poster>
            }
            trail={
              <SoftButton
                variant='tonal'
                size='icon'
                // На тренировке кнопку жмут уставшей рукой — цель не меньше 48px
                className='size-12'
                onClick={() => onEdit({ set, measure: item.measure, weightMode: item.weightMode })}
                aria-label={`Исправить подход ${set.number}`}
              >
                <PencilIcon aria-hidden />
              </SoftButton>
            }
          >
            <div className='mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5'>
              <SetPrevious
                item={item}
                set={set}
              />
              {timing.work && (
                <Text
                  as='span'
                  size='xs'
                  tone='muted'
                  className='tabular-nums'
                >
                  {timing.work}
                </Text>
              )}
              {timing.rest && (
                <Text
                  as='span'
                  size='xs'
                  tone={timing.over ? 'danger' : 'muted'}
                  className='tabular-nums'
                >
                  {timing.rest}
                </Text>
              )}
            </div>
          </Row>
        )
      })}
    </RowGroup>
  )
}

// Подходы прошедшей тренировки: плитки, между ними строки отдыха.
// У упражнения на время одна колонка — время подхода, веса нет. Единицы стоят при числах, поэтому шапка колонок не нужна
const PastSets = ({ item, onEdit }: SetRowsProps) => {
  const timed = isTimed(item.measure)
  return (
    <ol>
      {item.sets.map(set => (
        // У подхода из очереди серверного id ещё нет
        <li
          key={set.clientId ?? set.id}
          className='not-first:mt-3 has-[[data-rest]]:mt-0'
        >
          <SetRest
            item={item}
            set={set}
            live={false}
          />
          <div className='bg-sb-sheet rounded-tile flex'>
            <Poster
              as='span'
              size='md'
              tone='faint'
              className='flex w-14 shrink-0 items-center justify-center'
            >
              {set.number}
            </Poster>
            <div className='relative min-w-0 flex-1'>
              <div className={cn('grid min-h-16 items-center gap-x-2 gap-y-1.5 py-3 pr-16', !timed && 'grid-cols-2')}>
                {!timed && (
                  <Poster
                    as='span'
                    size='xl'
                  >
                    {/* Крупно — введённое число, «2×» мелко: рекорд и правка идут по весу одного */}
                    {set.weight > 0 && item.weightMode === 'PAIR' && <Unit>2×</Unit>}
                    {weightText(set.weight)}
                    {set.weight > 0 && <Unit>кг</Unit>}
                  </Poster>
                )}
                <Poster
                  as='span'
                  size='xl'
                  numeric={timed}
                >
                  {timed ? clockText(set.reps) : set.reps}
                  <Unit>{timed ? 'мин:с' : item.weightMode === 'PER_SIDE' ? 'раз ×2' : 'раз'}</Unit>
                  {/* Тихая метка вместо бейджа: подход сохранён на телефоне и уйдёт, когда появится сеть */}
                  {set.pending && (
                    <ClockIcon
                      className='text-muted-foreground ml-1.5 inline size-3.5 align-baseline'
                      aria-label='ждёт отправки'
                    />
                  )}
                </Poster>
              </div>
              <SoftButton
                variant='tonal'
                size='icon'
                className='absolute top-2 right-2 size-12'
                onClick={() => onEdit({ set, measure: item.measure, weightMode: item.weightMode })}
                aria-label={`Исправить подход ${set.number}`}
              >
                <PencilIcon aria-hidden />
              </SoftButton>
              <SetDuration
                item={item}
                set={set}
              />
            </div>
          </div>
        </li>
      ))}
    </ol>
  )
}

// Сохранённые подходы упражнения. Подходов может быть больше или меньше плана
export const SetList = ({ item, onEdit, live = true, onAdd, heading }: SetListProps) => {
  const Sets = live ? LiveSets : PastSets
  return (
    <Rise>
      {item.sets.length > 0 && (
        <div className='mb-3'>
          {/* На тренировке главный заголовок и счёт подходов — в блоке следующего подхода, здесь шапка тише */}
          {heading ?? (
            <Title
              as={live ? 'h2' : 'h3'}
              size='sm'
              className='px-2'
            >
              Подходы
            </Title>
          )}
        </div>
      )}
      {item.sets.length ? (
        <Sets
          item={item}
          onEdit={onEdit}
        />
      ) : (
        !live && (
          <Text
            size='sm'
            tone='muted'
            className='py-4'
          >
            Подходов не записано.
          </Text>
        )
      )}
      {onAdd && (
        // Обводка: запись без таймера — запасной путь, главный остаётся «Начать подход»
        <SoftButton
          className={cn('w-full', item.sets.length > 0 && 'mt-2')}
          onClick={onAdd}
        >
          <PlusIcon aria-hidden />
          Записать без таймера
        </SoftButton>
      )}
    </Rise>
  )
}
