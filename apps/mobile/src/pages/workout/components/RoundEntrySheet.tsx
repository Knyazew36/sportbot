import { Keyboard, View } from 'react-native';
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Undo2 } from 'lucide-react-native';

import { newClientId, type RoundEntryInput, roundEntrySchema, type RoundEntryValues, roundPrefill, type SetTiming, type SupersetRound, supersetLabels } from '@sportbot/api/entities/workout';
import { useAddSet } from '@/shared/local/entities/workout';
import { timeInput, timeLabel } from '@sportbot/api/lib/measure';
import { repsLabel, weightHint, weightLabel } from '@sportbot/api/lib/weight-mode';
import { cn } from '@/shared/lib/utils';
import { ErrorText } from '@/shared/ui/kit/ErrorText';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SoftBoxInput } from '@/shared/ui/kit/SoftBoxInput';
import { Text } from '@/shared/ui/kit/Typography';
import { Num } from '@/widgets/workout/Num';

type RoundEntryFormProps = {
  round: SupersetRound;
  onSubmit: (values: RoundEntryValues) => void;
};

const RoundEntryForm = ({ round, onSubmit }: RoundEntryFormProps) => {
  const labels = supersetLabels(round.members);
  const label = (itemId: number) => labels[round.members.findIndex((e) => e.id === itemId)];
  const { control, handleSubmit, setValue, formState } = useForm<RoundEntryInput, unknown, RoundEntryValues>({
    resolver: zodResolver(roundEntrySchema),
    defaultValues: {
      rows: round.round.map((e) => ({
        itemId: e.id,
        bodyweight: e.bodyweight,
        measure: e.measure,
        skip: false,
        ...roundPrefill(e),
      })),
    },
  });
  const { fields } = useFieldArray({ control, name: 'rows' });
  const rows = useWatch({ control, name: 'rows' });
  const blocked =
    rows.every((r) => r.skip) || rows.some((r) => !r.skip && r.measure === 'REPS' && !r.bodyweight && !r.weight.trim());

  return (
    <View className="gap-3">
      <View className="gap-2">
        {fields.map((field, i) => {
          const item = round.round.find((e) => e.id === field.itemId)!;
          const row = rows[i]!;
          const rowErrors = formState.errors.rows?.[i];
          const about = row.skip || row.measure !== 'REPS' || (item.bodyweight && item.weightMode === 'PAIR') ? null : weightHint(item.weightMode);
          const pair = !item.bodyweight && row.measure === 'REPS';
          return (
            <View key={field.id} className="bg-sb-sheet rounded-inner gap-2 p-3">
              <View className="flex-row items-center gap-2">
                <Num size="xs" tone="primary">
                  {label(item.id)}
                </Num>
                <Text size="sm" className={cn('min-w-0 flex-1', row.skip && 'text-muted-foreground line-through')} numberOfLines={1}>
                  {item.name}
                </Text>
                <SoftButton
                  variant={row.skip ? 'primary' : 'tonal'}
                  icon={row.skip ? Undo2 : undefined}
                  onPress={() => setValue(`rows.${i}.skip`, !row.skip, { shouldValidate: false })}
                >
                  {row.skip ? 'делал' : 'не делал'}
                </SoftButton>
              </View>
              {!row.skip && (
                // Два поля в ряд только у упражнения с весом: flex-1 в столбце схлопнул бы поле до нуля
                <View className={cn('gap-2', pair && 'flex-row')}>
                  {!item.bodyweight && row.measure === 'REPS' && (
                    <Controller
                      control={control}
                      name={`rows.${i}.weight`}
                      render={({ field }) => (
                        <SoftBoxInput
                          label={weightLabel(item.weightMode)}
                          placeholder="?"
                          keyboardType="decimal-pad"
                          {...field}
                          onChangeText={field.onChange}
                          value={field.value}
                          // Вес пустой — поле подсвечено: без веса круг не записать
                          invalid={!row.weight.trim()}
                          className="flex-1"
                        />
                      )}
                    />
                  )}
                  <Controller
                    control={control}
                    name={`rows.${i}.reps`}
                    render={({ field }) => (
                      <SoftBoxInput
                        label={row.measure === 'REPS' ? repsLabel(item.weightMode) : `время, ${timeLabel(row.measure)}`}
                        keyboardType={row.measure === 'TIME' ? 'default' : 'number-pad'}
                        placeholder={row.measure === 'REPS' ? String(item.repsMin) : timeInput(row.measure, item.repsMin)}
                        {...field}
                        onChangeText={field.onChange}
                        value={field.value}
                        className={cn(pair && 'flex-1')}
                      />
                    )}
                  />
                </View>
              )}
              {about ? (
                <Text size="2xs" tone="muted">
                  {about}
                </Text>
              ) : null}
              <ErrorText errors={[rowErrors?.weight, rowErrors?.reps]} />
            </View>
          );
        })}
      </View>
      <ErrorText errors={[formState.errors.rows?.root ?? formState.errors.rows]} />
      <KeyButton tone="blue" size="xl" icon={Check} disabled={blocked} onPress={handleSubmit(onSubmit)}>
        Записать круг
      </KeyButton>
    </View>
  );
};

type RoundEntrySheetProps = {
  open: boolean;
  round: SupersetRound | null;
  timing: () => SetTiming;
  onClose: () => void;
  onSaved: (addedIds: number[]) => void;
};

export const RoundEntrySheet = ({ open, round, timing, onClose, onSaved }: RoundEntrySheetProps) => {
  const add = useAddSet();

  const submit = ({ rows }: RoundEntryValues) => {
    Keyboard.dismiss();
    const done = rows.filter((r) => !r.skip);
    const time = timing();
    onSaved(done.map((r) => r.itemId));
    done.forEach((r, i) =>
      add.mutate({
        itemId: r.itemId,
        weight: r.weight,
        reps: r.reps,
        ...(i === 0 ? time : { doneAt: time.doneAt }),
        clientId: newClientId(),
      }),
    );
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => !next && onClose()}
      title={`Круг ${round?.number}, суперсет ${round?.letter}`}
      description="Проверь вес и повторы — подставлены с прошлого раза"
    >
      {open && round && <RoundEntryForm key={`${round.superset}-${round.number}`} round={round} onSubmit={submit} />}
    </Sheet>
  );
};
