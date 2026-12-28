import { View } from 'react-native';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { type AdminExercise, useAdminExercise, useSaveExercise, useUploadCatalogImage } from '@sportbot/api/entities/admin';
import {
  type ExerciseFormInput,
  exerciseFormSchema,
  type ExerciseFormValues,
  toTextList,
} from '@sportbot/api/entities/catalog';

import { applyFieldErrors } from '@/shared/lib/form';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { ExerciseFields } from '@/widgets/catalog/ExerciseFields';

import { ItemScreen, leaveItem } from './ItemScreen';
import { ItemStatus } from './ItemStatus';

// Упражнение справочника: все поля business-tz, 5.2
const useExerciseForm = (exercise: AdminExercise | null) =>
  useForm<ExerciseFormInput, unknown, ExerciseFormValues>({
    resolver: zodResolver(exerciseFormSchema),
    defaultValues: {
      name: exercise?.name ?? '',
      technique: exercise?.technique ?? '',
      steps: toTextList(exercise?.steps),
      mistakes: toTextList(exercise?.mistakes),
      imageEndPath: exercise?.imageEndPath ?? null,
      videoUrl: exercise?.videoUrl ?? '',
      equipment: exercise?.equipment ?? 'BARBELL',
      measure: exercise?.measure ?? 'REPS',
      weightMode: exercise?.weightMode ?? 'TOTAL',
      imagePath: exercise?.imagePath ?? null,
      primary: exercise?.primary ?? [],
      secondary: exercise?.secondary ?? [],
      jointIds: exercise?.jointIds ?? [],
      variantGroup: exercise?.variantGroup ?? '',
    },
  });

const ExerciseForm = ({ id, exercise }: { id: number | null; exercise: AdminExercise | null }) => {
  const save = useSaveExercise();
  const upload = useUploadCatalogImage();
  const form = useExerciseForm(exercise);

  const submit = form.handleSubmit((values) =>
    save
      .mutateAsync({ id, ...values })
      .then(leaveItem)
      .catch((error) => applyFieldErrors(error, form.setError)),
  );

  return (
    <ItemScreen
      title={exercise?.name ?? 'Новая запись'}
      subtitle="упражнение"
      saving={save.isPending}
      onSave={() => void submit()}
    >
      <FormProvider {...form}>
        <View className="px-gutter">
          <ExerciseFields
            isNew={!exercise}
            withVariants
            images={{
              upload,
              initialUrl: exercise?.imageUrl ?? null,
              end: { initialUrl: exercise?.imageEndUrl ?? null },
            }}
          />
        </View>
      </FormProvider>
      {id != null && exercise ? <ItemStatus kind="exercise" id={id} item={exercise} /> : null}
    </ItemScreen>
  );
};

export const ExerciseEditor = ({ id }: { id: number | null }) => {
  const exercise = useAdminExercise(id);
  // Форма берёт значения один раз при монтировании: фоновое перечитывание не стирает набранное
  if (id == null) return <ExerciseForm id={null} exercise={null} />;
  if (exercise.data) return <ExerciseForm id={id} exercise={exercise.data} />;
  return (
    <ItemScreen title="Запись" subtitle="упражнение" saving={false} onSave={null}>
      <SoftQueryState query={exercise}>{() => null}</SoftQueryState>
    </ItemScreen>
  );
};
