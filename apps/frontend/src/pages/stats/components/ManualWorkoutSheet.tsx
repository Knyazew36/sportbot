import { zodResolver } from '@hookform/resolvers/zod'
import { format } from 'date-fns'
import { Controller, useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'

import { complexLetter, type Program, usePrograms, useProgram, queueIndexOf } from '@sportbot/api/entities/program'
import {
  type ManualWorkoutInput,
  manualWorkoutSchema,
  type ManualWorkoutValues,
  useCreateManualWorkout,
} from '@sportbot/api/entities/workout'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { applyFieldErrors } from '@/shared/lib/form'
import { EXERCISE_FORMS } from '@/shared/lib/plural-forms'
import { ChoiceGroup, ChoiceTile } from '@/shared/ui/kit/ChoiceTile'
import { ErrorText } from '@/shared/ui/kit/ErrorText'
import { LetterMark } from '@/shared/ui/kit/LetterMark'
import { QueryState } from '@/shared/ui/kit/QueryState'
import { SoftButton, SoftLink } from '@/shared/ui/kit/SoftButton'
import { SoftFieldBox, SoftInput, SoftLabel } from '@/shared/ui/kit/SoftField'
import { Text } from '@/shared/ui/kit/Typography'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'
import { pluralize } from '@front-cmdt/utils/pluralize'

type ManualWorkoutSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const ManualWorkoutForm = ({ program }: { program: Program | null }) => {
  const navigate = useNavigate()
  const create = useCreateManualWorkout()
  const today = format(new Date(), 'yyyy-MM-dd')
  // Пустой комплекс не засчитать: в тренировке не было бы упражнений для подходов
  const complexes = (program?.complexes ?? []).filter(c => c.exercises.length)
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ManualWorkoutInput, unknown, ManualWorkoutValues>({
    resolver: zodResolver(manualWorkoutSchema(today)),
    defaultValues: { date: today, complexId: complexes.find(c => c.isNext)?.id ?? complexes[0]?.id },
  })

  if (!complexes.length)
    return (
      <div className='px-gutter flex flex-col gap-4 pb-6'>
        <Text tone='soft'>
          {program
            ? 'В активной программе нет тренировок с упражнениями — добавь их, чтобы было что отметить.'
            : 'Нет активной программы — выбери или собери её, чтобы было из чего выбрать тренировку.'}
        </Text>
        <SoftLink
          to={ROUTES.PROGRAMS}
          variant='primary'
          size='lg'
          className='w-full'
        >
          К программам
        </SoftLink>
      </div>
    )

  return (
    // Поля прокручиваются, кнопка закреплена внизу шторки
    <form
      className='flex min-h-0 flex-1 flex-col'
      onSubmit={handleSubmit(values =>
        create
          .mutateAsync(values)
          // Подходы вписываются на экране исправления; «Назад» оттуда ведёт в посещения на месяц тренировки
          .then(workout =>
            navigate(`${buildPath(ROUTES.WORKOUT_EDIT, { workoutId: workout.id })}?month=${values.date.slice(0, 7)}`),
          )
          .catch(error => applyFieldErrors(error, setError)),
      )}
    >
      <div className='px-gutter flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto pb-2'>
        <SoftFieldBox
          label='День'
          error={errors.date?.message}
        >
          <SoftInput
            type='date'
            max={today}
            {...register('date')}
          />
        </SoftFieldBox>
        <div className='flex flex-col gap-2'>
          <SoftLabel>Тренировка</SoftLabel>
          <Controller
            control={control}
            name='complexId'
            render={({ field }) => (
              <ChoiceGroup aria-label='Тренировка'>
                {complexes.map(c => (
                  <ChoiceTile
                    key={c.id}
                    lead={<LetterMark>{complexLetter(queueIndexOf(program!.complexes, c.id))}</LetterMark>}
                    title={c.name}
                    description={pluralize(c.exercises.length, EXERCISE_FORMS)}
                    selected={c.id === field.value}
                    onSelect={() => field.onChange(c.id)}
                  />
                ))}
              </ChoiceGroup>
            )}
          />
          <ErrorText errors={errors.complexId} />
        </div>
      </div>

      <div className='px-gutter pt-2 pb-6'>
        <SoftButton
          type='submit'
          variant='primary'
          size='lg'
          className='w-full'
          disabled={create.isPending}
        >
          Добавить
        </SoftButton>
      </div>
    </form>
  )
}

// Тренировка, которую забыли отметить: день и комплекс, подходы — потом на экране исправления
export const ManualWorkoutSheet = ({ open, onOpenChange }: ManualWorkoutSheetProps) => {
  const programs = usePrograms()
  const activeId = programs.data?.find(p => p.active)?.id
  const program = useProgram(activeId)
  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
    >
      <SheetContent
        fullHeight
        className='data-[side=bottom]:max-h-[min(92dvh,var(--sheet-ceiling))]'
      >
        <SheetHeader>
          <SheetTitle>Добавить тренировку</SheetTitle>
          <SheetDescription>
            Засчитается в посещения и серию. Подходы впишешь на следующем шаге — или оставишь пустой.
          </SheetDescription>
        </SheetHeader>
        {open && (
          <QueryState query={programs}>
            {() =>
              // Нет активной программы — запрос её состава выключен, форма покажет подсказку
              activeId == null ? (
                <ManualWorkoutForm program={null} />
              ) : (
                <QueryState query={program}>{p => <ManualWorkoutForm program={p} />}</QueryState>
              )
            }
          </QueryState>
        )}
      </SheetContent>
    </Sheet>
  )
}
