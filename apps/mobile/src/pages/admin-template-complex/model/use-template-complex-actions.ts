import { useQueryClient } from '@tanstack/react-query';

import {
  adminTemplateKeys,
  useDeleteTemplateComplex,
  useDeleteTemplateExercise,
  useRenameTemplateComplex,
  useReorderTemplateExercises,
  useSetTemplateComplexWarmup,
  useUngroupTemplateExercise,
  useUngroupTemplateSuperset,
  useUpdateTemplateExercise,
} from '@sportbot/api/entities/admin';
import type { Program } from '@sportbot/api/entities/program';

import { useComplexEditing } from '@/widgets/program-editor/use-complex-editing';

// Правки уходят на сервер по очереди; удаление упражнения и разборку суперсета можно отменить 3 секунды
export const useTemplateComplexActions = (templateId: number, complexId: number, onDeleted: () => void) => {
  const queryClient = useQueryClient();
  const renameComplex = useRenameTemplateComplex();
  const setWarmup = useSetTemplateComplexWarmup();
  const deleteComplex = useDeleteTemplateComplex();
  const updateExercise = useUpdateTemplateExercise();
  const deleteExercise = useDeleteTemplateExercise();
  const reorderExercises = useReorderTemplateExercises();
  const ungroupExercise = useUngroupTemplateExercise();
  const ungroupSuperset = useUngroupTemplateSuperset();

  return useComplexEditing({
    mutations: {
      renameComplex: (id, name) => renameComplex.mutateAsync({ id, name }),
      setWarmup: (id, warmupMinutes) => setWarmup.mutateAsync({ id, warmupMinutes }),
      deleteComplex: (id) => deleteComplex.mutateAsync(id),
      updateExercise: (id, plan) => updateExercise.mutateAsync({ id, ...plan }),
      deleteExercise: (id) => deleteExercise.mutateAsync(id),
      reorderExercises: (id, ids) => reorderExercises.mutateAsync({ complexId: id, ids }),
      ungroupExercise: (id) => ungroupExercise.mutateAsync(id),
      ungroupSuperset: (id, superset) => ungroupSuperset.mutateAsync({ complexId: id, superset }),
    },
    readComplex: () =>
      queryClient
        .getQueryData<Program>(adminTemplateKeys.detail(templateId))
        ?.complexes.find((c) => c.id === complexId),
    onDeleted,
  });
};
