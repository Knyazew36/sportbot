import { zodResolver } from '@hookform/resolvers/zod'
import {
  newClientId,
  type SetEntryInput,
  setEntrySchema,
  type SetEntryValues,
  type SetTiming,
  type TimeSetInput,
  timeSetSchema,
  useAddSet,
  weightText,
  type WorkoutItem,
  type WorkoutSetValues,
} from '@sportbot/api/entities/workout'
import { isTimed, timeInput, timeLabel } from '@sportbot/api/lib/measure'
import { asksReserve } from '@sportbot/api/lib/reserve'
import { repsLabel, weightHint, weightLabel } from '@sportbot/api/lib/weight-mode'
import { CheckIcon } from 'lucide-react'
import type { FormEvent } from 'react'
import { Controller, useForm } from 'react-hook-form'

import { cn } from '@/shared/lib/utils'
import { BoxInput } from '@/shared/ui/kit/BoxInput'
import { ErrorText } from '@/shared/ui/kit/ErrorText'
import { Text } from '@/shared/ui/kit/Typography'
import { Button } from '@/shared/ui/shadcn/animate-ui/components/buttons/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'

import { exerciseNow } from '../model/exercise-now'

import { ReserveField } from './ReserveField'
import { setCaption } from './set-caption'

/** Подсказка, которую запишет кнопка: чуть тусклее введённого числа */
const SUGGESTED = '[&_input]:placeholder:text-foreground/45'

type SetEntryFormProps = {
  item: WorkoutItem
  /** Спросить запас повторов: последний плановый подход упражнения */
  askReserve: boolean
  onSubmit: (values: SetEntryValues) => void
}

const SetEntryForm = ({ item, askReserve, onSubmit }: SetEntryFormProps) => {
  // Подсказка в полях — то же число, что крупно на экране упражнения: цель, иначе прошлый раз
  const { target, hint } = exerciseNow(item)
  const {
    register,
    control,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<SetEntryInput, unknown, SetEntryValues>({
    resolver: zodResolver(setEntrySchema),
    // Поля открываются пустыми — прошлое значение только подсказкой
    defaultValues: { weight: '', reps: '', reserve: null },
  })
  const about = weightHint(item.weightMode)
  // Нулевой вес не подсказка: weightText даёт «свой», а это не число
  const weight = (target ?? hint)?.weight
  const suggestedWeight = weight ? weightText(weight) : ''
  const suggestedReps = String((target?.reps ?? hint?.reps ?? item.repsMax) || '')
  // Пустое поле — согласие с подсказкой: она записывается как введённая
  const save = (e: FormEvent) => {
    e.preventDefault()
    if (!getValues('weight').trim()) setValue('weight', suggestedWeight)
    if (!getValues('reps').trim()) setValue('reps', suggestedReps)
    void handleSubmit(onSubmit)()
  }

  return (
    <form
      onSubmit={save}
      autoComplete='off'
      // С вопросом о запасе повторов шторка чуть выше: отступ снизу поднимает ответы и кнопку
      className={cn('px-gutter flex flex-col gap-3 pt-3 pb-6', askReserve && 'pb-14')}
    >
      <div className='grid grid-cols-2 gap-2'>
        <BoxInput
          label={item.bodyweight ? 'вес, если есть' : weightLabel(item.weightMode)}
          placeholder={suggestedWeight || (item.bodyweight ? 'свой' : '0')}
          className={cn('py-2 [&_input]:h-12 [&_input]:text-[40px]', suggestedWeight && SUGGESTED)}
          autoFocus={!item.bodyweight}
          {...register('weight')}
        />
        <BoxInput
          label={repsLabel(item.weightMode)}
          inputMode='numeric'
          placeholder={suggestedReps}
          className={cn('py-2 [&_input]:h-12 [&_input]:text-[40px]', SUGGESTED)}
          autoFocus={item.bodyweight}
          {...register('reps')}
        />
      </div>
      {about && (
        <Text
          size='2xs'
          tone='muted'
        >
          {about}
        </Text>
      )}
      {askReserve && (
        <Controller
          control={control}
          name='reserve'
          render={({ field }) => (
            <ReserveField
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
      )}
      <ErrorText errors={[errors.weight, errors.reps]} />
      <Button
        type='submit'
        size='xl'
        className='w-full'
      >
        <CheckIcon
          className='size-7'
          strokeWidth={3}
        />
        Записать подход
      </Button>
    </form>
  )
}

type TimeEntryFormProps = {
  item: WorkoutItem
  /** Время по секундомеру: подставляется в поле, его можно поправить */
  elapsed: number | undefined
  onSubmit: (values: WorkoutSetValues) => void
}

// Подход на время: одно поле. По секундомеру время уже вписано — остаётся нажать кнопку
const TimeEntryForm = ({ item, elapsed, onSubmit }: TimeEntryFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TimeSetInput, unknown, WorkoutSetValues>({
    resolver: zodResolver(timeSetSchema(item.measure)),
    defaultValues: { time: elapsed ? timeInput(item.measure, elapsed) : '' },
  })

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      autoComplete='off'
      className='px-gutter flex flex-col gap-3 pt-3 pb-6'
    >
      <BoxInput
        label={`время, ${timeLabel(item.measure)}`}
        inputMode={item.measure === 'TIME' ? 'text' : 'numeric'}
        placeholder={timeInput(item.measure, item.repsMax)}
        className='py-2 [&_input]:h-12 [&_input]:text-[40px]'
        autoFocus={!elapsed}
        {...register('time')}
      />
      <ErrorText errors={errors.time} />
      <Button
        type='submit'
        size='xl'
        className='w-full'
      >
        <CheckIcon
          className='size-7'
          strokeWidth={3}
        />
        Записать подход
      </Button>
    </form>
  )
}

type SetEntrySheetProps = {
  open: boolean
  item: WorkoutItem
  /** Время подхода на момент записи */
  timing: () => SetTiming
  /** Настройка профиля: спрашивать запас повторов на последнем подходе */
  askReserve: boolean
  onClose: () => void
  /** Подход отправляется — экран закрепляет упражнение за собой */
  onSubmitStart: () => void
  /** Подход принят к отправке: экран идёт дальше (отдых), не дожидаясь сервера */
  onSaved: () => void
}

// Ввод подхода после «Закончил подход»: два крупных поля и одна кнопка (frontend-tz, 8.2).
// Отправка не держит экран: подход встаёт в офлайн-очередь, шторка закрывается сразу,
// подход виден в списке с меткой «ждёт отправки», пока сервер его не принял
export const SetEntrySheet = ({
  open,
  item,
  timing,
  askReserve,
  onClose,
  onSubmitStart,
  onSaved,
}: SetEntrySheetProps) => {
  const add = useAddSet()
  const number = item.sets.length + 1
  const timed = isTimed(item.measure)

  const submit = ({ reserve, ...values }: WorkoutSetValues & { reserve?: SetEntryValues['reserve'] }) => {
    // До onSaved: он останавливает секундомер, и время подхода пропало бы
    const time = timing()
    // Первый подход делает упражнение «сделанным», и без закрепления экран ушёл бы к следующему несделанному
    onSubmitStart()
    // Клавиатура уходит вместе со шторкой, а не после неё
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    onSaved()
    add.mutate({ itemId: item.id, ...values, ...time, reserve: reserve ?? undefined, clientId: newClientId() })
  }

  return (
    <Sheet
      open={open}
      onOpenChange={next => !next && onClose()}
    >
      <SheetContent>
        <SheetHeader>
          <SheetTitle className='first-letter:uppercase'>{setCaption(number, item.plannedSets)}</SheetTitle>
        </SheetHeader>
        {open &&
          (timed ? (
            <TimeEntryForm
              key={number}
              item={item}
              elapsed={timing().workSeconds ?? undefined}
              onSubmit={submit}
            />
          ) : (
            <SetEntryForm
              key={number}
              item={item}
              askReserve={asksReserve(item, number, askReserve)}
              onSubmit={submit}
            />
          ))}
      </SheetContent>
    </Sheet>
  )
}
