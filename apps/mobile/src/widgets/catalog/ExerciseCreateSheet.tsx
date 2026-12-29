import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Plus } from 'lucide-react-native';

import {
  type ExerciseCreateInput,
  exerciseCreateSchema,
  type ExerciseCreateValues,
  useCreateDraft,
} from '@sportbot/api/entities/catalog';
import { useSaveExercise, useUploadCatalogImage } from '@sportbot/api/entities/admin';
import { useIsGuest } from '@/shared/api';
import { ROUTES } from '@/shared/config/routes';
import { useCreateLocalExercise } from '@/shared/local/entities/catalog';
import { applyFieldErrors } from '@/shared/lib/form';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SoftButton } from '@/shared/ui/kit/SoftButton';

import { ExerciseFields } from './ExerciseFields';
import { SimilarEntries } from './SimilarEntries';

/** draft — только что создано личной записью (а не похожее из справочника) */
export type CreatedExercise = { id: number; name: string; draft?: boolean };

const DEFAULTS: ExerciseCreateInput = {
  name: '',
  technique: '',
  steps: [],
  mistakes: [],
  videoUrl: '',
  equipment: null,
  measure: 'REPS',
  weightMode: 'TOTAL',
  imagePath: null,
  primary: [],
  secondary: [],
  jointIds: [],
};

type CreateFormProps = {
  direct: boolean;
  onCreated: (exercise: CreatedExercise, pickedSimilar?: boolean) => void;
};

// Своё упражнение — личной записью (и у админа тоже): публикация в справочник отдельно, с карточки.
// Из админки (direct) запись сразу попадает в общий справочник
const CreateForm = ({ direct, onCreated }: CreateFormProps) => {
  const createDraft = useCreateDraft();
  const createLocal = useCreateLocalExercise();
  const guest = useIsGuest();
  const saveExercise = useSaveExercise();
  const upload = useUploadCatalogImage();
  const form = useForm<ExerciseCreateInput, unknown, ExerciseCreateValues>({
    resolver: zodResolver(exerciseCreateSchema),
    defaultValues: DEFAULTS,
  });

  const save = (values: ExerciseCreateValues): Promise<CreatedExercise> =>
    guest
      ? createLocal.mutateAsync(values).then((entry) => ({ ...entry, draft: true }))
      : direct
      ? saveExercise.mutateAsync({ id: null, ...values }).then((e) => ({ id: e.id, name: e.name }))
      : createDraft
          .mutateAsync({
            kind: 'exercise',
            ...values,
            technique: values.technique ?? undefined,
            videoUrl: values.videoUrl ?? undefined,
            equipment: values.equipment ?? undefined,
            imagePath: values.imagePath ?? undefined,
          })
          .then((entry) => ({ id: entry.id, name: entry.name, draft: true }));

  const submit = form.handleSubmit((values) =>
    save(values)
      .then((created) => onCreated(created))
      .catch((error) => applyFieldErrors(error, form.setError)),
  );

  return (
    <FormProvider {...form}>
      <View className="gap-4 pt-1">
        <ExerciseFields
          isNew
          images={direct ? { upload, initialUrl: null } : undefined}
          // Похожие ищет сервер — гостю подсказки нет
          afterName={(name) =>
            guest ? null : (
              <SimilarEntries
                kind="exercise"
                name={name}
                hint="Не то? Заполни поля ниже — создадим новое."
                onPick={(entry) => onCreated(entry, true)}
              />
            )
          }
        />
        <KeyButton icon={Plus} loading={createDraft.isPending || createLocal.isPending || saveExercise.isPending} onPress={() => void submit()}>
          {direct ? 'Добавить в справочник' : 'Сохранить'}
        </KeyButton>
      </View>
    </FormProvider>
  );
};

type ExerciseCreateSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Из админки: запись сразу попадает в общий справочник */
  direct?: boolean;
  /**
   * Созданное (или выбранное похожее из справочника) сразу уходит наружу вместо экрана «Готово» —
   * так замена на тренировке ставит его без лишних шагов
   */
  onCreated?: (exercise: CreatedExercise) => void;
};

const exerciseHref = (id: number) => ({ pathname: ROUTES.EXERCISE, params: { exerciseId: String(id) } });

// Новое упражнение (business-tz, 5.5) — порт widgets/catalog/ExerciseCreateSheet.tsx:
// одна шторка для всех входов — справочник, подбор, замена на тренировке
export const ExerciseCreateSheet = ({ open, onOpenChange, onCreated, direct = false }: ExerciseCreateSheetProps) => {
  const [created, setCreated] = useState<CreatedExercise | null>(null);
  const guest = useIsGuest();

  const close = (next: boolean) => {
    onOpenChange(next);
    if (!next) setCreated(null);
  };

  const done = (exercise: CreatedExercise, pickedSimilar?: boolean) => {
    if (onCreated) {
      onCreated(exercise);
      close(false);
    } else if (pickedSimilar) {
      // Похожее уже есть в справочнике — показываем его карточку вместо создания дубля
      close(false);
      router.push(exerciseHref(exercise.id));
    } else setCreated(exercise);
  };

  return (
    <Sheet
      open={open}
      onOpenChange={close}
      title={created ? (direct ? 'Добавлено' : 'Сохранено') : 'Новое упражнение'}
      description={
        guest
          ? created
            ? `«${created.name}» уже можно ставить в тренировки. После входа оно переедет в аккаунт.`
            : 'Пока хранится на этом телефоне, после входа переедет в аккаунт.'
          : created
          ? direct
            ? `«${created.name}» уже в справочнике.`
            : `«${created.name}» уже можно ставить в тренировки. Чтобы оно появилось в общем справочнике, нажми «Опубликовать» на карточке.`
          : direct
            ? 'Запись сразу попадёт в справочник.'
            : 'Будет видно только тебе. В общий справочник — по кнопке «Опубликовать», после проверки.'
      }
    >
      {created ? (
        <View className="gap-3">
          <SoftButton
            size="lg"
            onPress={() => {
              // Шторка рисуется поверх всего стека — сперва закрываем
              close(false);
              router.push(exerciseHref(created.id));
            }}
          >
            Открыть карточку
          </SoftButton>
          <KeyButton icon={Check} onPress={() => close(false)}>
            Готово
          </KeyButton>
        </View>
      ) : (
        open && (
          <CreateForm direct={direct} onCreated={done} />
        )
      )}
    </Sheet>
  );
};
