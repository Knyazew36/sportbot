import { router, useLocalSearchParams } from 'expo-router';

import { type Program } from '@sportbot/api/entities/program';
import { useProgram } from '@/shared/local/entities/program';

import { routeHref, routePath, ROUTES } from '@/shared/config/routes';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';
import { ComplexEditor } from '@/widgets/program-editor/ComplexEditor';

import { useComplexActions } from './model/use-complex-actions';

// Комплекс программы на отдельном экране (frontend-tz, 10.3): название и упражнения с планом.
// Отдельно от списка комплексов, чтобы редактор программы не превращался в стену полей
const ComplexPage = () => {
  const params = useLocalSearchParams<{ programId: string; complexId: string }>();
  const programId = Number(params.programId);
  const complexId = Number(params.complexId);
  const program = useProgram(programId);
  // В тренировку попадают и с главной программ (новая тренировка) — возвращаем всё равно в программу
  const back = () => router.dismissTo(routeHref(ROUTES.PROGRAM, { programId }));
  const { view, actions } = useComplexActions(programId, complexId, back);
  const pick = (p: Program) => {
    const complex = p.complexes.find((c) => c.id === complexId);
    return complex && view(complex);
  };

  return (
    <Screen
      fullscreen
      header={
        <SoftTopBar
          onBack={back}
          title={program.data?.complexes.find((c) => c.id === complexId)?.name ?? 'Тренировка'}
          action={
            // Правки уже ушли на сервер по ходу; кнопка подтверждает и возвращает в программу
            <SoftButton variant="success" size="sm" onPress={back}>
              Сохранить
            </SoftButton>
          }
        />
      }
      className="gap-6 pt-4"
    >
      <SoftQueryState
        query={program}
        isEmpty={(p) => !pick(p)}
        empty={{ title: 'Тренировки нет', description: 'Её уже удалили. Вернись в программу.' }}
      >
        {(p) => {
          const complex = pick(p);
          return (
            complex && (
              <ComplexEditor
                complex={complex}
                actions={actions(complex)}
                addExerciseTo={routePath(ROUTES.PROGRAM_ADD_EXERCISE, { programId, complexId })}
              />
            )
          );
        }}
      </SoftQueryState>
    </Screen>
  );
};

export default ComplexPage;
