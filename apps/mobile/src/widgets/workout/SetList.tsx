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
import { ArrowDown, ArrowUp, Clock, Pencil, Plus } from 'lucide-react-native'
import type { ReactNode } from 'react'
import { View } from 'react-native'

import { cn } from '@/shared/lib/utils'
import { Icon } from '@/shared/ui/kit/Icon'
import { Rise } from '@/shared/ui/kit/Reveal'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Text, Title, Unit } from '@/shared/ui/kit/Typography'

import { Num } from './Num'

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

// Колонки плитки прошедшей тренировки, как grid-cols-2 фронта: CSS grid в Uniwind нет, поэтому ряды flex
const VALUE_COL = 'min-w-0 flex-1'

type SetDetailsProps = {
  item: WorkoutItem
  set: WorkoutSet
}

type SetRestProps = SetDetailsProps & {
  live: boolean
  first: boolean
}

// Строка между плитками: отдых идёт между подходами, а не внутри них
const SetRest = ({ item, set, live, first }: SetRestProps) => {
  const rest = set.restBeforeSeconds
  // В прошедшей тренировке «прошлый раз» может оказаться ей самой — сравниваем только в идущей
  const previous = live ? (lastSetHint(item.last, set.number)?.restBeforeSeconds ?? null) : null
  // Отдыха нет — плитки всё равно не слипаются
  if (rest === null && previous === null) return first ? null : <View className='h-3' />
  const target = rest === null ? null : set.restTargetSeconds
  const over = rest !== null && target !== null && rest > target
  return (
    <View className='flex-row'>
      {/* Линия от номера к номеру: подходы читаются одной цепочкой. Над первым подходом соединять не с чем */}
      <View className='w-14 shrink-0 items-center'>{!first && <View className='bg-sb-ink/10 w-[3px] flex-1 rounded-full' />}</View>
      <View className='min-w-0 flex-1 flex-row flex-wrap items-baseline gap-x-3 px-1 py-2.5'>
        <Text
          size='xs'
          tone='muted'
        >
          Отдых
        </Text>
        {rest !== null && (
          <Num
            size='xs'
            tone={over ? 'danger' : 'inherit'}
            className='tabular-nums'
          >
            {restText(rest)}
          </Num>
        )}
        {target !== null && (
          <Text
            size='xs'
            tone='muted'
            className='tabular-nums'
          >
            {`план ${restText(target)}`}
          </Text>
        )}
        {previous !== null && (
          <Text
            size='xs'
            tone='muted'
            className='tabular-nums'
          >
            {`было ${restText(previous)}`}
          </Text>
        )}
      </View>
    </View>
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
  <View className='flex-row items-center gap-1'>
    <Text
      size='xs'
      tone='muted'
      className='tabular-nums'
    >
      {`было ${text}`}
    </Text>
    {now > before && (
      <Icon
        as={ArrowUp}
        className='text-positive size-3.5'
        strokeWidth={3}
        accessibilityLabel='больше, чем в прошлый раз'
      />
    )}
    {now < before && (
      <Icon
        as={ArrowDown}
        className='text-destructive size-3.5'
        strokeWidth={3}
        accessibilityLabel='меньше, чем в прошлый раз'
      />
    )}
  </View>
)

// Тот же подход в прошлый раз — в строке справки под значением
const SetPrevious = ({ item, set }: SetDetailsProps) => {
  const previous = lastSetHint(item.last, set.number)
  if (!previous) return null
  if (isTimed(item.measure))
    return (
      <SetCompare
        now={set.reps}
        before={previous.reps}
        text={lastSetText(previous, item.measure)}
      />
    )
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
              <Num
                size='sm'
                className='text-sb-ink/40'
              >
                {set.number}
              </Num>
            }
            title={
              <View className='flex-row items-center gap-1.5'>
                <Num
                  size='md'
                  numeric={timed}
                  numberOfLines={1}
                  className='text-sb-ink shrink'
                >
                  {timed ? (
                    clockText(set.reps)
                  ) : (
                    <>
                      {/* Крупно — введённое число, «2×» мелко: рекорд и правка идут по весу одного */}
                      {set.weight > 0 && item.weightMode === 'PAIR' && <Unit>2× </Unit>}
                      {weightText(set.weight)}
                      {set.weight > 0 && <Unit> кг</Unit>}
                      {` × ${set.reps}`}
                    </>
                  )}
                  <Unit> {timed ? 'мин:с' : item.weightMode === 'PER_SIDE' ? 'раз ×2' : 'раз'}</Unit>
                </Num>
                {/* Тихая метка вместо бейджа: подход сохранён на телефоне и уйдёт, когда появится сеть.
                    Иконка рядом, а не внутри текста: SVG внутри Text на Android не рисуется */}
                {set.pending && (
                  <Icon
                    as={Clock}
                    className='text-muted-foreground size-3.5'
                    accessibilityLabel='ждёт отправки'
                  />
                )}
              </View>
            }
            trail={
              <SoftButton
                variant='tonal'
                size='icon'
                // На тренировке кнопку жмут уставшей рукой — цель крупнее обычной
                className='size-12'
                icon={Pencil}
                onPress={() => onEdit({ set, measure: item.measure, weightMode: item.weightMode })}
                accessibilityLabel={`Исправить подход ${set.number}`}
              />
            }
          >
            <View className='flex-row flex-wrap items-center gap-x-3 gap-y-0.5'>
              <SetPrevious
                item={item}
                set={set}
              />
              {timing.work && (
                <Text
                  size='xs'
                  tone='muted'
                  className='tabular-nums'
                >
                  {timing.work}
                </Text>
              )}
              {timing.rest && (
                <Text
                  size='xs'
                  tone={timing.over ? 'danger' : 'muted'}
                  className='tabular-nums'
                >
                  {timing.rest}
                </Text>
              )}
            </View>
          </Row>
        )
      })}
    </RowGroup>
  )
}

// Подвал плитки: сколько длился подход.
// У упражнения на время длительность и есть главное значение плитки — второй раз не повторяем
const SetDuration = ({ item, set }: SetDetailsProps) => {
  if (isTimed(item.measure) || set.workSeconds === null) return null
  return (
    <View className='mr-3'>
      <View className='bg-sb-ink/10 h-px' />
      <View className='flex-row items-baseline gap-3 py-2'>
        <Text
          size='xs'
          tone='muted'
        >
          Работа
        </Text>
        <Num
          size='xs'
          className='tabular-nums'
        >
          {clockText(set.workSeconds)}
        </Num>
      </View>
    </View>
  )
}

// Подходы прошедшей тренировки: плитки, между ними строки отдыха.
// У упражнения на время одна колонка — время подхода, веса нет. Единицы стоят при числах, поэтому шапка колонок не нужна
const PastSets = ({ item, onEdit }: SetRowsProps) => {
  const timed = isTimed(item.measure)
  return (
    <View>
      {item.sets.map((set, index) => (
        // У подхода из очереди серверного id ещё нет
        <View key={set.clientId ?? set.id}>
          <SetRest
            item={item}
            set={set}
            live={false}
            first={index === 0}
          />
          <View className='bg-sb-sheet rounded-tile flex-row'>
            <View className='w-14 shrink-0 items-center justify-center'>
              <Num
                size='md'
                tone='faint'
              >
                {set.number}
              </Num>
            </View>
            <View className='min-w-0 flex-1'>
              <View className='min-h-16 flex-row items-center gap-2 py-2 pr-2'>
                {!timed && (
                  <Num
                    size='xl'
                    className={cn(VALUE_COL, 'text-sb-ink')}
                    numberOfLines={1}
                  >
                    {/* Крупно — введённое число, «2×» мелко: рекорд и правка идут по весу одного */}
                    {set.weight > 0 && item.weightMode === 'PAIR' && <Unit>2× </Unit>}
                    {weightText(set.weight)}
                    {set.weight > 0 && <Unit> кг</Unit>}
                  </Num>
                )}
                <View className={cn(VALUE_COL, 'flex-row items-center gap-1.5')}>
                  <Num
                    size='xl'
                    numeric={timed}
                    numberOfLines={1}
                    className='text-sb-ink shrink'
                  >
                    {timed ? clockText(set.reps) : set.reps}
                    <Unit> {timed ? 'мин:с' : item.weightMode === 'PER_SIDE' ? 'раз ×2' : 'раз'}</Unit>
                  </Num>
                  {/* Иконка рядом, а не внутри текста: SVG внутри Text на Android не рисуется */}
                  {set.pending && (
                    <Icon
                      as={Clock}
                      className='text-muted-foreground size-3.5'
                      accessibilityLabel='ждёт отправки'
                    />
                  )}
                </View>
                <SoftButton
                  variant='tonal'
                  size='icon'
                  className='size-12'
                  icon={Pencil}
                  onPress={() => onEdit({ set, measure: item.measure, weightMode: item.weightMode })}
                  accessibilityLabel={`Исправить подход ${set.number}`}
                />
              </View>
              <SetDuration
                item={item}
                set={set}
              />
            </View>
          </View>
        </View>
      ))}
    </View>
  )
}

// Сохранённые подходы упражнения. Подходов может быть больше или меньше плана
export const SetList = ({ item, onEdit, live = true, onAdd, heading }: SetListProps) => {
  const Sets = live ? LiveSets : PastSets
  return (
    <Rise>
      {item.sets.length > 0 && (
        <View className='mb-3'>
          {/* На тренировке главный заголовок и счёт подходов — в блоке следующего подхода, здесь шапка тише */}
          {heading ?? (
            <Title
              size='sm'
              accessibilityRole='header'
              className='text-sb-ink px-2'
            >
              Подходы
            </Title>
          )}
        </View>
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
          icon={Plus}
          className={cn(item.sets.length > 0 && 'mt-2')}
          onPress={onAdd}
        >
          Записать без таймера
        </SoftButton>
      )}
    </Rise>
  )
}
