import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { type ComplexExerciseInput, complexExerciseMinutesSchema, complexExerciseSchema, complexExerciseTimeSchema, type ComplexExerciseValues, type ProgramExercise } from '@sportbot/api/entities/program';
import { isTimed, timeInput } from '@sportbot/api/lib/measure';

import { applyFieldErrors } from '@/shared/lib/form';
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField';

type Field = keyof ComplexExerciseInput;

type ExercisePlanFormProps = {
  exercise: ProgramExercise;
  onPlanChange: (plan: ComplexExerciseValues) => Promise<unknown>;
};

// План «3 × 8–12» — порт widgets/program-editor/ExercisePlanForm.tsx. Сохраняется, когда фокус
// ушёл из всех полей плана. У удержания вместо повторов — секунды «30–60», у кардио — одно число минут «20»
export const ExercisePlanForm = ({ exercise, onPlanChange }: ExercisePlanFormProps) => {
  const { measure } = exercise;
  const timed = isTimed(measure);
  const single = measure === 'MINUTES';
  const reps = (value: number) => (timed ? timeInput(measure, value) : String(value));
  const schema =
    measure === 'MINUTES' ? complexExerciseMinutesSchema : measure === 'TIME' ? complexExerciseTimeSchema : complexExerciseSchema;
  const {
    control,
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
      // Цель есть только у упражнений с весом: у остальных поля нет, и цель не трогается
      ...(timed ? {} : { targetWeight: exercise.targetWeight ? String(exercise.targetWeight) : '' }),
    },
  });

  const save = handleSubmit((plan) => {
    const same =
      plan.sets === exercise.sets &&
      plan.repsMin === exercise.repsMin &&
      plan.repsMax === exercise.repsMax &&
      (plan.targetWeight === undefined || plan.targetWeight === exercise.targetWeight);
    if (same) return;
    return onPlanChange(plan).catch((error) => applyFieldErrors(error, setError));
  });

  // Переход между полями плана — ещё правка: blur одного и focus другого приходят подряд, ждём кадр
  const focused = useRef<Field | null>(null);
  const focus = (name: Field) => {
    focused.current = name;
  };
  const blur = (name: Field) => {
    if (focused.current === name) focused.current = null;
    setTimeout(() => {
      if (!focused.current) void save();
    }, 0);
  };

  // Шторку смахнули с полем в фокусе — поле исчезает без blur, и правка пропала бы
  const saveRef = useRef(save);
  useEffect(() => {
    saveRef.current = save;
  });
  useEffect(
    () => () => {
      if (!focused.current) return;
      focused.current = null;
      void saveRef.current();
    },
    [],
  );

  const input = (
    name: Field,
    label: string,
    keyboard: 'number-pad' | 'numbers-and-punctuation' | 'decimal-pad',
    placeholder?: string,
  ) => (
    <View className="min-w-0 flex-1">
      <SoftFieldBox label={label} error={errors[name]?.message}>
        <Controller
          control={control}
          name={name}
          render={({ field }) => (
            <SoftInput
              value={field.value ?? ''}
              placeholder={placeholder}
              onChangeText={field.onChange}
              onFocus={() => focus(name)}
              onBlur={() => {
                field.onBlur();
                blur(name);
              }}
              onSubmitEditing={() => void save()}
              // Двоеточие для «мм:сс» есть только на клавиатуре со знаками; минуты и повторы — числа
              keyboardType={keyboard}
              selectTextOnFocus
            />
          )}
        />
      </SoftFieldBox>
    </View>
  );

  const timeKeyboard = measure === 'TIME' ? 'numbers-and-punctuation' : 'number-pad';

  return (
    <View className="gap-3">
      <View className="flex-row items-start gap-2.5">
        {input('sets', 'Подходов', 'number-pad')}
        {timed ? (
          <View className="flex-1" />
        ) : (
          input('targetWeight', exercise.weightMode === 'PAIR' ? 'На руку, кг' : 'Цель, кг', 'decimal-pad', '—')
        )}
      </View>
      <View className="flex-row items-start gap-2.5">
        {input('repsMin', single ? 'Минут' : timed ? 'Время от' : 'Повторов от', timeKeyboard)}
        {single ? <View className="flex-1" /> : input('repsMax', timed ? 'Время до' : 'Повторов до', timeKeyboard)}
      </View>
    </View>
  );
};
