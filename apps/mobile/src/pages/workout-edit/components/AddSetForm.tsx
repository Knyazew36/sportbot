import { View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react-native';

import { newClientId, type TimeSetInput, timeSetSchema, type WorkoutItem, type WorkoutSetInput, workoutSetSchema, type WorkoutSetValues } from '@sportbot/api/entities/workout';
import { useAddSet } from '@/shared/local/entities/workout';
import { isTimed, timeLabel } from '@sportbot/api/lib/measure';
import { repsLabel, weightHint, weightLabel } from '@sportbot/api/lib/weight-mode';
import { applyFieldErrors } from '@/shared/lib/form';
import { ErrorText } from '@/shared/ui/kit/ErrorText';
import { SoftBoxInput } from '@/shared/ui/kit/SoftBoxInput';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { Text } from '@/shared/ui/kit/Typography';

const AddButton = ({ item, pending, onPress }: { item: WorkoutItem; pending: boolean; onPress: () => void }) => (
  <SoftButton
    variant="primary"
    size="icon"
    className="rounded-field h-auto min-h-14 w-14"
    icon={Plus}
    loading={pending}
    accessibilityLabel={`Добавить подход в «${item.name}»`}
    onPress={onPress}
  />
);

// Подход на время: одно поле — секунды или мм:сс
const TimeAddForm = ({ item }: { item: WorkoutItem }) => {
  const add = useAddSet();
  const { control, handleSubmit, reset, setError, formState } = useForm<TimeSetInput, unknown, WorkoutSetValues>({
    resolver: zodResolver(timeSetSchema(item.measure)),
    defaultValues: { time: '' },
  });

  const submit = handleSubmit((values) =>
    add
      .mutateAsync({ itemId: item.id, ...values, clientId: newClientId() })
      .then(() => reset({ time: '' }))
      .catch((error) => applyFieldErrors(error, setError)),
  );

  return (
    <View className="mt-3 gap-2">
      <View className="flex-row items-stretch gap-2">
        <Controller
          control={control}
          name="time"
          render={({ field }) => (
            <View className="flex-1">
              <SoftBoxInput
                label={`время, ${timeLabel(item.measure)}`}
                keyboardType={item.measure === 'TIME' ? 'numbers-and-punctuation' : 'number-pad'}
                invalid={!!formState.errors.time}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
              />
            </View>
          )}
        />
        <AddButton item={item} pending={add.isPending} onPress={() => void submit()} />
      </View>
      <ErrorText errors={formState.errors.time} />
    </View>
  );
};

const RepsAddForm = ({ item }: { item: WorkoutItem }) => {
  const add = useAddSet();
  const { control, handleSubmit, reset, setError, formState } = useForm<WorkoutSetInput, unknown, WorkoutSetValues>({
    resolver: zodResolver(workoutSetSchema),
    defaultValues: { weight: '', reps: '' },
  });
  const about = weightHint(item.weightMode);

  const submit = handleSubmit((values) =>
    add
      .mutateAsync({ itemId: item.id, ...values, clientId: newClientId() })
      .then(() => reset({ weight: '', reps: '' }))
      .catch((error) => applyFieldErrors(error, setError)),
  );

  return (
    <View className="mt-3 gap-2">
      <View className="flex-row items-stretch gap-2">
        <Controller
          control={control}
          name="weight"
          render={({ field }) => (
            <View className="flex-1">
              <SoftBoxInput
                label={weightLabel(item.weightMode)}
                placeholder="свой"
                keyboardType="decimal-pad"
                invalid={!!formState.errors.weight}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
              />
            </View>
          )}
        />
        <Controller
          control={control}
          name="reps"
          render={({ field }) => (
            <View className="flex-1">
              <SoftBoxInput
                label={repsLabel(item.weightMode)}
                keyboardType="number-pad"
                invalid={!!formState.errors.reps}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
              />
            </View>
          )}
        />
        <AddButton item={item} pending={add.isPending} onPress={() => void submit()} />
      </View>
      {about ? (
        <Text size="2xs" tone="muted" className="px-1">
          {about}
        </Text>
      ) : null}
      <ErrorText errors={[formState.errors.weight, formState.errors.reps]} />
    </View>
  );
};

// Дописать забытый подход в прошедшую тренировку: встаёт последним, упражнение засчитывается сделанным.
// Ошибку поля показываем одной строкой под рядом, а не под каждым узким полем
export const AddSetForm = ({ item }: { item: WorkoutItem }) =>
  isTimed(item.measure) ? <TimeAddForm item={item} /> : <RepsAddForm item={item} />;
