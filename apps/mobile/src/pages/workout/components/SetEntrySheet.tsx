import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check } from 'lucide-react-native';
import { useState } from 'react';
import { Keyboard, View } from 'react-native';

import { newClientId, type SetEntryInput, setEntrySchema, type SetEntryValues, type SetTiming, type TimeSetInput, timeSetSchema, weightText, type WorkoutItem, type WorkoutSetValues } from '@sportbot/api/entities/workout';
import { useAddSet } from '@/shared/local/entities/workout';
import { isTimed, timeInput, timeLabel } from '@sportbot/api/lib/measure';
import { asksReserve } from '@sportbot/api/lib/reserve';
import { repsLabel, weightHint, weightLabel } from '@sportbot/api/lib/weight-mode';
import { Button } from '@/shared/ui/kit/Button';
import { ErrorText } from '@/shared/ui/kit/ErrorText';
import { Icon } from '@/shared/ui/kit/Icon';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { cn } from '@/shared/lib/utils';
import { BoxInput } from '@/shared/ui/kit/BoxInput';
import { Text } from '@/shared/ui/kit/Typography';

import { exerciseNow } from '../model/exercise-now';

import { ReserveField } from './ReserveField';
import { ReserveHelpSheet } from './ReserveHelpSheet';
import { setCaption } from './set-caption';

/** Подсказка, которую запишет кнопка: чуть тусклее введённого числа */
const SUGGESTED = 'accent-foreground/45';

type SetEntryFormProps = {
  item: WorkoutItem;
  /** Спросить запас повторов: последний плановый подход упражнения */
  askReserve: boolean;
  onReserveHelp: () => void;
  onSubmit: (values: SetEntryValues) => void;
};

const SetEntryForm = ({ item, askReserve, onReserveHelp, onSubmit }: SetEntryFormProps) => {
  // Подсказка в полях — то же число, что крупно на экране упражнения: цель, иначе прошлый раз
  const { target, hint } = exerciseNow(item);
  const { control, handleSubmit, formState, getValues, setValue } = useForm<SetEntryInput, unknown, SetEntryValues>({
    resolver: zodResolver(setEntrySchema),
    defaultValues: { weight: '', reps: '', reserve: null },
  });
  const about = weightHint(item.weightMode);
  // Нулевой вес не подсказка: weightText даёт «свой», а это не число
  const weight = (target ?? hint)?.weight;
  const suggestedWeight = weight ? weightText(weight) : '';
  const suggestedReps = String((target?.reps ?? hint?.reps ?? item.repsMax) || '');
  // Пустое поле — согласие с подсказкой: она записывается как введённая
  const save = () => {
    if (!getValues('weight').trim()) setValue('weight', suggestedWeight);
    if (!getValues('reps').trim()) setValue('reps', suggestedReps);
    void handleSubmit(onSubmit)();
  };

  return (
    // С вопросом о запасе повторов шторка чуть выше: отступ снизу поднимает ответы и кнопку
    <View className={cn('gap-3 pt-3', askReserve && 'pb-8')}>
      <View className="flex-row gap-2">
        <Controller
          control={control}
          name="weight"
          render={({ field }) => (
            <BoxInput large
              label={item.bodyweight ? 'вес, если есть' : weightLabel(item.weightMode)}
              placeholder={suggestedWeight || (item.bodyweight ? 'свой' : '0')}
              {...(suggestedWeight && { placeholderTextColorClassName: SUGGESTED })}
              keyboardType="decimal-pad"
              autoFocus={!item.bodyweight}
              {...field}
              onChangeText={field.onChange}
              value={field.value}
              className="flex-1 py-2"
            />
          )}
        />
        <Controller
          control={control}
          name="reps"
          render={({ field }) => (
            <BoxInput large
              label={repsLabel(item.weightMode)}
              placeholder={suggestedReps}
              placeholderTextColorClassName={SUGGESTED}
              keyboardType="number-pad"
              autoFocus={item.bodyweight}
              {...field}
              onChangeText={field.onChange}
              value={field.value}
              className="flex-1 py-2"
            />
          )}
        />
      </View>
      {about ? (
        <Text size="2xs" tone="muted">
          {about}
        </Text>
      ) : null}
      {askReserve ? (
        <Controller
          control={control}
          name="reserve"
          render={({ field }) => <ReserveField value={field.value} onChange={field.onChange} onHelp={onReserveHelp} />}
        />
      ) : null}
      <ErrorText errors={[formState.errors.weight, formState.errors.reps]} />
      <Button size="xl" block onPress={save}>
        <Icon as={Check} className="size-7" strokeWidth={3} />
        Записать подход
      </Button>
    </View>
  );
};

type TimeEntryFormProps = {
  item: WorkoutItem;
  elapsed: number | undefined;
  onSubmit: (values: WorkoutSetValues) => void;
};

const TimeEntryForm = ({ item, elapsed, onSubmit }: TimeEntryFormProps) => {
  const { control, handleSubmit, formState } = useForm<TimeSetInput, unknown, WorkoutSetValues>({
    resolver: zodResolver(timeSetSchema(item.measure)),
    defaultValues: { time: elapsed ? timeInput(item.measure, elapsed) : '' },
  });

  return (
    <View className="gap-3 pt-3">
      <Controller
        control={control}
        name="time"
        render={({ field }) => (
          <BoxInput large
            label={`время, ${timeLabel(item.measure)}`}
            keyboardType={item.measure === 'TIME' ? 'default' : 'number-pad'}
            placeholder={timeInput(item.measure, item.repsMax)}
            autoFocus={!elapsed}
            {...field}
            onChangeText={field.onChange}
            value={field.value}
            className="py-2"
          />
        )}
      />
      <ErrorText errors={formState.errors.time} />
      <Button size="xl" block onPress={handleSubmit(onSubmit)}>
        <Icon as={Check} className="size-7" strokeWidth={3} />
        Записать подход
      </Button>
    </View>
  );
};

type SetEntrySheetProps = {
  open: boolean;
  item: WorkoutItem;
  timing: () => SetTiming;
  /** Настройка профиля: спрашивать запас повторов на последнем подходе */
  askReserve: boolean;
  onClose: () => void;
  onSubmitStart: () => void;
  onSaved: () => void;
};

// Ввод подхода после «Закончил подход»: два крупных поля и одна кнопка.
// Отправка не держит экран: подход встаёт в офлайн-очередь, шторка закрывается сразу,
// подход виден в списке с меткой «ждёт отправки», пока сервер его не принял
export const SetEntrySheet = ({ open, item, timing, askReserve, onClose, onSubmitStart, onSaved }: SetEntrySheetProps) => {
  const add = useAddSet();
  const [helpOpen, setHelpOpen] = useState(false);
  const number = item.sets.length + 1;
  const timed = isTimed(item.measure);

  const submit = ({ reserve, ...values }: WorkoutSetValues & { reserve?: SetEntryValues['reserve'] }) => {
    const time = timing();
    onSubmitStart();
    Keyboard.dismiss();
    onSaved();
    add.mutate({ itemId: item.id, ...values, ...time, reserve: reserve ?? undefined, clientId: newClientId() });
  };

  return (
    <>
      <Sheet open={open} onOpenChange={(next) => !next && onClose()} title={setCaption(number, item.plannedSets)}>
        {open &&
          (timed ? (
            <TimeEntryForm key={number} item={item} elapsed={timing().workSeconds ?? undefined} onSubmit={submit} />
          ) : (
            <SetEntryForm
              key={number}
              item={item}
              askReserve={asksReserve(item, number, askReserve)}
              onReserveHelp={() => {
                // Клавиатура перекрыла бы справку
                Keyboard.dismiss();
                setHelpOpen(true);
              }}
              onSubmit={submit}
            />
          ))}
      </Sheet>
      {/* Соседом, а не внутри формы: справка — своя шторка поверх ввода, набранное в полях остаётся */}
      <ReserveHelpSheet open={helpOpen} onOpenChange={setHelpOpen} />
    </>
  );
};
