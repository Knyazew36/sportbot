import { zodResolver } from '@hookform/resolvers/zod'
import { CheckIcon, UndoIcon } from 'lucide-react'
import { useFieldArray, useForm } from 'react-hook-form'

import {
  newClientId,
  type RoundEntryInput,
  roundEntrySchema,
  type RoundEntryValues,
  roundPrefill,
  type SetTiming,
  type SupersetRound,
  supersetLabels,
  useAddSet,
} from '@sportbot/api/entities/workout'
import { timeInput, timeLabel } from '@sportbot/api/lib/measure'
import { repsLabel, weightHint, weightLabel } from '@sportbot/api/lib/weight-mode'
import { cn } from '@/shared/lib/utils'
import { BoxInput } from '@/shared/ui/kit/BoxInput'
import { ErrorText } from '@/shared/ui/kit/ErrorText'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Poster, Text } from '@/shared/ui/kit/Typography'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'

type RoundEntryFormProps = {
  round: SupersetRound
  onSubmit: (values: RoundEntryValues) => void
}

const RoundEntryForm = ({ round, onSubmit }: RoundEntryFormProps) => {
  const labels = supersetLabels(round.members)
  const label = (itemId: number) => labels[round.members.findIndex(e => e.id === itemId)]
  const {
    control,
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<RoundEntryInput, unknown, RoundEntryValues>({
    resolver: zodResolver(roundEntrySchema),
    // Поля заполнены заранее: обычно круг повторяет прошлый, и остаётся нажать одну кнопку
    defaultValues: {
      rows: round.round.map(e => ({
        itemId: e.id,
        bodyweight: e.bodyweight,
        measure: e.measure,
        skip: false,
        ...roundPrefill(e),
      })),
    },
  })
  const { fields } = useFieldArray({ control, name: 'rows' })
  const rows = watch('rows')
  // Пустой вес — не догадка, а пропуск: кнопка ждёт, пока его впишут
  const blocked = rows.every(r => r.skip) || rows.some(r => !r.skip && r.measure === 'REPS' && !r.bodyweight && !r.weight.trim())

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      autoComplete='off'
      // Длинный суперсет не влезает в шторку: строки прокручиваются, а «Записать круг» всегда под пальцем
      className='flex min-h-0 flex-1 flex-col gap-3 px-gutter pb-6'
    >
      <ol className='flex min-h-0 flex-col gap-2 overflow-y-auto overscroll-contain'>
        {fields.map((field, i) => {
          const item = round.round.find(e => e.id === field.itemId)!
          const row = rows[i]!
          const rowErrors = errors.rows?.[i]
          const about = row.skip || row.measure !== 'REPS' || (item.bodyweight && item.weightMode === 'PAIR') ? null : weightHint(item.weightMode)
          return (
            <li
              key={field.id}
              className='bg-sb-sheet rounded-inner shrink-0 p-3'
            >
              <div className='flex items-center gap-2'>
                <Poster
                  as='span'
                  size='sm'
                  tone='primary'
                >
                  {label(item.id)}
                </Poster>
                <Text
                  size='sm'
                  className={cn('min-w-0 flex-1 truncate', row.skip && 'text-muted-foreground line-through')}
                >
                  {item.name}
                </Text>
                <SoftButton
                  variant={row.skip ? 'primary' : 'tonal'}
                  className='shrink-0 px-4'
                  onClick={() => setValue(`rows.${i}.skip`, !row.skip, { shouldValidate: false })}
                >
                  {row.skip ? <UndoIcon aria-hidden /> : null}
                  {row.skip ? 'делал' : 'не делал'}
                </SoftButton>
              </div>
              {!row.skip && (
                <div className={cn('mt-2 grid gap-2', item.bodyweight || row.measure !== 'REPS' ? 'grid-cols-1' : 'grid-cols-2')}>
                  {!item.bodyweight && row.measure === 'REPS' && (
                    <BoxInput
                      label={weightLabel(item.weightMode)}
                      placeholder='?'
                      // Вес пустой — обводка акцентом: без веса круг не записать
                      className={cn('py-1.5', !row.weight.trim() && 'outline-sb-blue outline-2')}
                      {...register(`rows.${i}.weight`)}
                    />
                  )}
                  <BoxInput
                    label={row.measure === 'REPS' ? repsLabel(item.weightMode) : `время, ${timeLabel(row.measure)}`}
                    inputMode={row.measure === 'TIME' ? 'text' : 'numeric'}
                    placeholder={row.measure === 'REPS' ? String(item.repsMin) : timeInput(row.measure, item.repsMin)}
                    className='py-1.5'
                    {...register(`rows.${i}.reps`)}
                  />
                </div>
              )}
              {about && (
                <Text
                  size='2xs'
                  tone='muted'
                  className='mt-1.5'
                >
                  {about}
                </Text>
              )}
              <ErrorText
                className='mt-1'
                errors={[rowErrors?.weight, rowErrors?.reps]}
              />
            </li>
          )
        })}
      </ol>
      <ErrorText errors={[errors.rows?.root ?? errors.rows]} />
      <KeyButton flat
        type='submit'
        tone='blue'
        size='xl'
        icon={CheckIcon}
        className='shrink-0'
        disabled={blocked}
      >
        Записать круг
      </KeyButton>
    </form>
  )
}

type RoundEntrySheetProps = {
  open: boolean
  round: SupersetRound | null
  /** Время круга на момент записи */
  timing: () => SetTiming
  onClose: () => void
  /** Круг принят к отправке: id упражнений, по которым записан подход. Экран идёт дальше, не дожидаясь сервера */
  onSaved: (addedIds: number[]) => void
}

// Ввод круга суперсета после «Закончил круг»: строка на участника, одна кнопка.
// Подходы встают в офлайн-очередь по одному на упражнение — как обычные, со своим clientId
export const RoundEntrySheet = ({ open, round, timing, onClose, onSaved }: RoundEntrySheetProps) => {
  const add = useAddSet()

  const submit = ({ rows }: RoundEntryValues) => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    const done = rows.filter(r => !r.skip)
    // До onSaved: он останавливает секундомер круга
    const time = timing()
    onSaved(done.map(r => r.itemId))
    // Секундомер мерил весь круг: время и план отдыха — первому подходу, остальным только момент записи
    done.forEach((r, i) =>
      add.mutate({
        itemId: r.itemId,
        weight: r.weight,
        reps: r.reps,
        ...(i === 0 ? time : { doneAt: time.doneAt }),
        clientId: newClientId(),
      }),
    )
  }

  return (
    <Sheet
      open={open}
      onOpenChange={next => !next && onClose()}
    >
      <SheetContent>
        <SheetHeader>
          <SheetTitle>
            Круг {round?.number}, суперсет {round?.letter}
          </SheetTitle>
          <SheetDescription>Проверь вес и повторы — подставлены с прошлого раза</SheetDescription>
        </SheetHeader>
        {open && round && (
          <RoundEntryForm
            key={`${round.superset}-${round.number}`}
            round={round}
            onSubmit={submit}
          />
        )}
      </SheetContent>
    </Sheet>
  )
}
