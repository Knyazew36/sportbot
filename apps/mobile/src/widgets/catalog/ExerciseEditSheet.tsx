import { useState } from 'react';
import { View } from 'react-native';
import { Controller, FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Send } from 'lucide-react-native';

import {
  type CatalogExercise,
  type ExerciseProposalInput,
  exerciseProposalSchema,
  type ExerciseProposalValues,
  toTextList,
  useProposeExercise,
} from '@sportbot/api/entities/catalog';

import { applyFieldErrors } from '@/shared/lib/form';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftFieldBox, SoftTextarea } from '@/shared/ui/kit/SoftField';
import { AccountOnly } from '@/widgets/account-required/AccountRequired';
import { Text } from '@/shared/ui/kit/Typography';

import { ExerciseFields } from './ExerciseFields';
import { FieldSection } from './FieldSection';

type ExerciseEditSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  exercise: CatalogExercise;
};

// Картинку здесь не меняют: выбор фото с устройства — отдельная задача (expo-image-picker), как в ExerciseFields
const ProposalForm = ({ exercise, onSent }: { exercise: CatalogExercise; onSent: () => void }) => {
  const propose = useProposeExercise();
  const form = useForm<ExerciseProposalInput, unknown, ExerciseProposalValues>({
    resolver: zodResolver(exerciseProposalSchema),
    defaultValues: {
      name: exercise.name,
      technique: exercise.technique ?? '',
      steps: toTextList(exercise.steps),
      mistakes: toTextList(exercise.mistakes),
      videoUrl: exercise.videoUrl ?? '',
      equipment: exercise.equipment,
      measure: exercise.measure,
      weightMode: exercise.weightMode,
      primary: exercise.primaryMuscles.map((m) => m.id),
      secondary: exercise.secondaryMuscles.map((m) => m.id),
      jointIds: exercise.joints.map((j) => j.id),
      comment: '',
    },
  });
  const { comment: _comment, ...changed } = form.formState.dirtyFields;
  const errors = form.formState.errors;

  // Бэк сам оставит только реально изменённые поля — шлём форму целиком
  const submit = form.handleSubmit(({ comment, ...values }) =>
    propose
      .mutateAsync({ exerciseId: exercise.id, comment: comment || undefined, ...values })
      .then(onSent)
      .catch((error) => applyFieldErrors(error, form.setError)),
  );

  return (
    <FormProvider {...form}>
      <View className="gap-4 pt-1">
        <Text size="sm" className="text-sb-ink/55">
          Поправь, что неверно. Запись изменится после проверки администратором.
        </Text>
        <ExerciseFields />
        <FieldSection title="Комментарий">
          <Controller
            control={form.control}
            name="comment"
            render={({ field }) => (
              <SoftFieldBox label="Что было не так" error={errors.comment?.message}>
                <SoftTextarea
                  placeholder="Например: на картинке другое упражнение"
                  maxLength={500}
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                />
              </SoftFieldBox>
            )}
          />
        </FieldSection>
        <KeyButton
          icon={Send}
          loading={propose.isPending}
          // Один комментарий — не правка: для него есть жалоба текстом
          disabled={!Object.keys(changed).length}
          onPress={() => void submit()}
        >
          На модерацию
        </KeyButton>
      </View>
    </FormProvider>
  );
};

// «Предложить правку»: пользователь меняет поля упражнения, правка уходит администратору (business-tz, 5.7) —
// порт widgets/catalog/ExerciseEditSheet.tsx
export const ExerciseEditSheet = ({ open, onOpenChange, exercise }: ExerciseEditSheetProps) => {
  const [sent, setSent] = useState(false);

  const close = (next: boolean) => {
    onOpenChange(next);
    if (!next) setSent(false);
  };

  return (
    <Sheet
      open={open}
      onOpenChange={close}
      title={sent ? 'Спасибо!' : 'Предложить правку'}
      description={sent ? 'Правка у администратора. Бот напишет, когда её проверят.' : `«${exercise.name}»`}
    >
      {sent ? (
        <SoftButton variant="tonal" size="lg" icon={Check} onPress={() => close(false)}>
          Готово
        </SoftButton>
      ) : (
        open && (
          <AccountOnly reason="Правки справочника проверяет администратор, им нужен автор.">
            <ProposalForm exercise={exercise} onSent={() => setSent(true)} />
          </AccountOnly>
        )
      )}
    </Sheet>
  );
};
