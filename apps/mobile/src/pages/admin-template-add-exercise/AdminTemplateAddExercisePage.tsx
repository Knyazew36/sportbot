import { router, useLocalSearchParams } from 'expo-router';

import { useAddTemplateExercises, useAdminTemplate } from '@sportbot/api/entities/admin';
import { pickerSubtitle, supersetTargetFromParams } from '@sportbot/api/entities/program';

import { ExercisePicker } from '@/widgets/program-editor/ExercisePicker';

// Подбор упражнений в комплекс шаблона (frontend-tz, 14.2)
const AdminTemplateAddExercisePage = () => {
  const { templateId: templateParam, complexId: complexParam, ...search } = useLocalSearchParams<{
    templateId: string;
    complexId: string;
    join?: string;
    superset?: string;
  }>();
  const templateId = Number(templateParam);
  const complexId = Number(complexParam);
  const target = supersetTargetFromParams(new URLSearchParams(search as Record<string, string>));
  const template = useAdminTemplate(templateId);
  const add = useAddTemplateExercises();
  const complex = template.data?.complexes.find((c) => c.id === complexId);

  return (
    <ExercisePicker
      presentIds={complex?.exercises.map((e) => e.exerciseId) ?? []}
      subtitle={pickerSubtitle(complex, target)}
      target={target}
      adding={add.isPending}
      directCreate
      // Экран тренировки лежит под подбором в стеке — туда и возвращаемся
      onAdd={(exerciseIds) => add.mutate({ complexId, exerciseIds, ...target }, { onSuccess: () => router.back() })}
    />
  );
};

export default AdminTemplateAddExercisePage;
