import { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { PencilLine, Plus } from 'lucide-react-native';

import { exerciseGuide } from '@sportbot/api/entities/catalog';
import { useCatalogExercise } from '@/shared/local/entities/catalog';
import { complexLetter } from '@sportbot/api/entities/program';
import { useAddComplexExercises, useActiveProgram } from '@/shared/local/entities/program';

import { ROUTES } from '@/shared/config/routes';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftStickyFooter } from '@/shared/ui/kit/SoftStickyFooter';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';
import { AddToComplexSheet } from '@/widgets/catalog/AddToComplexSheet';
import { ExerciseEditSheet } from '@/widgets/catalog/ExerciseEditSheet';
import { CatalogGuide } from '@/widgets/catalog-guide/CatalogGuide';

import { ExerciseHero } from './components/ExerciseHero';
import { ExerciseMuscles } from './components/ExerciseMuscles';
import { ExerciseVariants } from './components/ExerciseVariants';

// Карточка упражнения (frontend-tz, 11.2) — порт pages/exercise/ExercisePage.tsx.
// Открывается из справочника и шторки «Сегодня».
// «Назад» — системный: возвращает туда, откуда пришли. Плашки для своего видео нет: видеоредактор в мобилку не ставим
const ExercisePage = () => {
  const params = useLocalSearchParams<{ exerciseId: string }>();
  const exercise = useCatalogExercise(Number(params.exerciseId));
  const program = useActiveProgram();
  const add = useAddComplexExercises();
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  return (
    <Screen
      header={<SoftTopBar backTo={ROUTES.LIBRARY} />}
      footer={
        exercise.data ? (
          <SoftStickyFooter className="flex-row items-start">
            {/* Своё упражнение гостя есть только на телефоне — править на сервере нечего */}
            {exercise.data.id > 0 && (
              <SoftButton
                size="icon"
                className="size-16"
                icon={PencilLine}
                accessibilityLabel="Предложить правку"
                onPress={() => setEditOpen(true)}
              />
            )}
            <KeyButton icon={Plus} className="min-w-0 flex-1" disabled={!program.data} onPress={() => setAddOpen(true)}>
              {program.data ? 'В тренировку' : 'Нет активной программы'}
            </KeyButton>
          </SoftStickyFooter>
        ) : undefined
      }
      className="gap-6 pt-2"
    >
      <SoftQueryState query={exercise}>
        {(e) => (
          <>
            <ExerciseHero exercise={e} />
            <ExerciseMuscles exercise={e} />
            <CatalogGuide guide={exerciseGuide(e)} title="Техника" />
            {/* Ответ, сохранённый в кэше до появления поля, приходит без него */}
            <ExerciseVariants variants={e.variants ?? []} />

            {program.data && (
              <AddToComplexSheet
                open={addOpen}
                onOpenChange={setAddOpen}
                program={program.data.name}
                complexes={program.data.complexes.map((c, i) => ({
                  id: c.id,
                  letter: complexLetter(i),
                  title: c.name,
                  count: c.exercises.length,
                }))}
                onPick={(complexId) => add.mutateAsync({ complexId, exerciseIds: [e.id] })}
              />
            )}
            <ExerciseEditSheet open={editOpen} onOpenChange={setEditOpen} exercise={e} />
          </>
        )}
      </SoftQueryState>
    </Screen>
  );
};

export default ExercisePage;
