import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import {
  type ComplexExerciseInput,
  complexExerciseSchema,
  complexExerciseMinutesSchema,
  complexExerciseTimeSchema,
  type ComplexExerciseValues,
  type ProgramExercise,
} from '@sportbot/api/entities/program'
import { applyFieldErrors } from '@/shared/lib/form'
import { isTimed, timeInput } from '@sportbot/api/lib/measure'
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField'

type ExercisePlanFormProps = {
  exercise: ProgramExercise
  onPlanChange: (plan: ComplexExerciseValues) => Promise<unknown>
  className?: string
}

// План «3 × 8–12» сохраняется, когда фокус уходит из формы.
// У удержания вместо повторов — секунды «30–60», у кардио — одно число минут «20»
export const ExercisePlanForm = ({ exercise, onPlanChange, className }: ExercisePlanFormProps) => {
  const { measure } = exercise
  const timed = isTimed(measure)
  const single = measure === 'MINUTES'
  const reps = (value: number) => (timed ? timeInput(measure, value) : String(value))
  const schema =
    measure === 'MINUTES' ? complexExerciseMinutesSchema : measure === 'TIME' ? complexExerciseTimeSchema : complexExerciseSchema
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ComplexExerciseInput, unknown, ComplexExerciseValues>({
    resolver: zodResolver(schema),
    // values, а не defaultValues: после сохранения или правки в боте поля встают в новое значение
    values: {
      sets: String(exercise.sets),
      repsMin: reps(exercise.repsMin),
      repsMax: reps(exercise.repsMax),
      // Цель есть только у упражнений с весом: у остальных поля нет, и сервер её не трогает
      ...(timed ? {} : { targetWeight: exercise.targetWeight ? String(exercise.targetWeight) : '' }),
    },
  })

  const save = handleSubmit(plan => {
    const same =
      plan.sets === exercise.sets &&
      plan.repsMin === exercise.repsMin &&
      plan.repsMax === exercise.repsMax &&
      (plan.targetWeight === undefined || plan.targetWeight === exercise.targetWeight)
    if (same) return
    return onPlanChange(plan).catch(error => applyFieldErrors(error, setError))
  })

  // Двоеточие для «мм:сс» есть только на обычной клавиатуре; минуты — число
  const repsKeyboard = measure === 'TIME' ? 'text' : 'numeric'

  return (
    <form
      onSubmit={save}
      // Сохраняем, только когда фокус ушёл из всей формы: переход между полями плана — ещё правка
      onBlur={e => {
        if (!e.currentTarget.contains(e.relatedTarget)) void save()
      }}
      className={className}
    >
      <div className='grid grid-cols-2 gap-x-2.5 gap-y-3'>
        <SoftFieldBox
          label='Подходов'
          error={errors.sets?.message}
        >
          <SoftInput
            inputMode='numeric'
            {...register('sets')}
          />
        </SoftFieldBox>
        {timed ? (
          <span />
        ) : (
          <SoftFieldBox
            label={exercise.weightMode === 'PAIR' ? 'На руку, кг' : 'Цель, кг'}
            error={errors.targetWeight?.message}
          >
            <SoftInput
              inputMode='decimal'
              placeholder='—'
              {...register('targetWeight')}
            />
          </SoftFieldBox>
        )}
        <SoftFieldBox
          label={single ? 'Минут' : timed ? 'Время от' : 'Повторов от'}
          error={errors.repsMin?.message}
        >
          <SoftInput
            inputMode={repsKeyboard}
            {...register('repsMin')}
          />
        </SoftFieldBox>
        {!single && (
          <SoftFieldBox
            label={timed ? 'Время до' : 'Повторов до'}
            error={errors.repsMax?.message}
          >
            <SoftInput
              inputMode={repsKeyboard}
              {...register('repsMax')}
            />
          </SoftFieldBox>
        )}
      </div>
      {/* Enter на телефонной клавиатуре отправляет форму — отдельная кнопка не нужна */}
      <button
        type='submit'
        hidden
      />
    </form>
  )
}
