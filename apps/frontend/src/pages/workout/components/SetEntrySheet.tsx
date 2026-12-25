import { zodResolver } from '@hookform/resolvers/zod'
import { CheckIcon } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'

import {
  lastSetHint,
  lastSetText,
  newClientId,
  restText,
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
import { durationText, isTimed, timeInput, timeLabel } from '@sportbot/api/lib/measure'
import { asksReserve } from '@sportbot/api/lib/reserve'
import { repsLabel, weightHint, weightLabel } from '@sportbot/api/lib/weight-mode'
import { BoxInput } from '@/shared/ui/kit/BoxInput'
import { ErrorText } from '@/shared/ui/kit/ErrorText'
import { Text } from '@/shared/ui/kit/Typography'
import { Button } from '@/shared/ui/shadcn/animate-ui/components/buttons/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'

import { exerciseNow } from '../model/exercise-now'

import { ReserveField } from './ReserveField'
import { setCaption } from './set-caption'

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
    formState: { errors },
  } = useForm<SetEntryInput, unknown, SetEntryValues>({
    resolver: zodResolver(setEntrySchema),
    // Поля открываются пустыми — прошлое значение только подсказкой
    defaultValues: { weight: '', reps: '', reserve: null },
  })
  const about = weightHint(item.weightMode)

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      autoComplete='off'
      className='flex flex-col gap-3 px-gutter pt-3 pb-6'
    >
      <div className='grid grid-cols-2 gap-2'>
        <BoxInput
          label={item.bodyweight ? 'вес, если есть' : weightLabel(item.weightMode)}
          placeholder={
            target ? weightText(target.weight) : hint ? weightText(hint.weight) : item.bodyweight ? 'свой' : '0'
          }
          className='py-2 [&_input]:h-12 [&_input]:text-[40px]'
          autoFocus={!item.bodyweight}
          {...register('weight')}
        />
        <BoxInput
          label={repsLabel(item.weightMode)}
          inputMode='numeric'
          placeholder={String(target?.reps ?? hint?.reps ?? item.repsMax)}
          className='py-2 [&_input]:h-12 [&_input]:text-[40px]'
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
      className='flex flex-col gap-3 px-gutter pt-3 pb-6'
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
export const SetEntrySheet = ({ open, item, timing, askReserve, onClose, onSubmitStart, onSaved }: SetEntrySheetProps) => {
  const add = useAddSet()
  const hint = lastSetHint(item.last, item.sets.length + 1)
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
          {/* Отдых прошлого раза рядом с весом: видно, сколько тогда сидел перед этим подходом */}
          {(hint || timed) && (
            <SheetDescription>
              {timed
                ? hint
                  ? `Прошлый раз ${durationText(hint.reps)}`
                  : 'Сколько по времени'
                : hint && `Прошлый раз ${lastSetText(hint, item.measure, item.weightMode)}`}
              {hint?.restBeforeSeconds != null && ` · отдых ${restText(hint.restBeforeSeconds)}`}
            </SheetDescription>
          )}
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
