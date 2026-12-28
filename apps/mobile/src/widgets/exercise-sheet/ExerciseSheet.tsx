import type { ReactNode } from 'react';
import { View } from 'react-native';

import {
  exerciseGuide,
  stretchGuide,
  type CatalogKind,
  useCatalogExercise as useServerExercise,
  useCatalogStretch as useServerStretch,
} from '@sportbot/api/entities/catalog';
import { useCatalogExercise, useCatalogStretch } from '@/shared/local/entities/catalog';

import { toAssetUrl } from '@/shared/api';
import { FactList, FactRow } from '@/shared/ui/kit/FactRow';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SheetSection } from '@/shared/ui/kit/SheetSection';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftMistakeList, SoftStepList } from '@/shared/ui/kit/SoftStepList';
import { Tile } from '@/shared/ui/kit/Tile';
import { ImageCredit } from '@/widgets/catalog/ImageCredit';

import { SoftPhotoPair } from './SoftPhotoPair';

type ExerciseSheetProps = {
  /** Открытое упражнение; null — шторка закрыта. Название сразу в заголовке, пока карточка грузится */
  exercise: { id: number; name: string } | null;
  /** Растяжка показывается своей карточкой: удержание и «как делать» вместо техники */
  kind?: CatalogKind;
  onOpenChange: (open: boolean) => void;
  /** Над карточкой: переключатель участников суперсета */
  top?: ReactNode;
  /** Действие внизу шторки: «Заменить на это», «Подробнее» */
  action?: ReactNode;
  /** Админка: карточка с сервера — чужих черновиков в базе телефона нет */
  online?: boolean;
};

const names = (muscles: { name: string }[]) => muscles.map((m) => m.name).join(', ');

// Шаги и ошибки — по тихой плитке на блок
const Guide = ({ title, steps, mistakes }: { title: string; steps: string[]; mistakes: string[] }) => (
  <>
    {steps.length > 0 && (
      <SheetSection title={title}>
        <Tile>
          <SoftStepList items={steps} />
        </Tile>
      </SheetSection>
    )}
    {mistakes.length > 0 && (
      <SheetSection title="Ошибки">
        <Tile>
          <SoftMistakeList items={mistakes} />
        </Tile>
      </SheetSection>
    )}
  </>
);

// Карточка упражнения: фото, мышцы, техника
type ExerciseQuery = ReturnType<typeof useServerExercise> | ReturnType<typeof useCatalogExercise>;

const ExerciseView = ({ exercise }: { exercise: ExerciseQuery }) => {
  return (
    <SoftQueryState query={exercise} className="">
      {(e) => {
        const { steps, mistakes } = exerciseGuide(e);
        return (
          <View>
            <SheetSection>
              <SoftPhotoPair start={toAssetUrl(e.imageUrl) ?? null} end={toAssetUrl(e.imageEndUrl) ?? null} alt={e.name} />
              <ImageCredit credit={e.imageCredit} />
              <FactList>
                <FactRow label="Основные" value={names(e.primaryMuscles)} />
                {e.secondaryMuscles.length > 0 && <FactRow label="Помогают" value={names(e.secondaryMuscles)} />}
              </FactList>
            </SheetSection>
            <Guide title="Техника" steps={steps} mistakes={mistakes} />
          </View>
        );
      }}
    </SoftQueryState>
  );
};

// Карточка растяжки: фото, мышцы, удержание, как делать
type StretchQuery = ReturnType<typeof useServerStretch> | ReturnType<typeof useCatalogStretch>;

const StretchView = ({ stretch }: { stretch: StretchQuery }) => {
  return (
    <SoftQueryState query={stretch} className="">
      {(s) => {
        const guide = stretchGuide(s);
        return (
          <View>
            <SheetSection>
              <SoftPhotoPair start={toAssetUrl(s.imageUrl) ?? null} end={toAssetUrl(s.imageEndUrl) ?? null} alt={s.name} />
              <ImageCredit credit={s.imageCredit} />
              <FactList>
                <FactRow label="Мышцы" value={names(s.muscles)} />
                <FactRow label="Удержание" value={`${s.holdSeconds} с${s.perSide ? ', на каждую сторону' : ''}`} />
              </FactList>
            </SheetSection>
            <Guide title="Как делать" steps={guide.steps} mistakes={guide.mistakes} />
          </View>
        );
      }}
    </SoftQueryState>
  );
};

// Источник карточки — разными компонентами: хуки нельзя выбирать условием внутри одного
const ExerciseDetails = ({ id }: { id: number }) => <ExerciseView exercise={useCatalogExercise(id)} />;
const StretchDetails = ({ id }: { id: number }) => <StretchView stretch={useCatalogStretch(id)} />;
const ServerExerciseDetails = ({ id }: { id: number }) => <ExerciseView exercise={useServerExercise(id)} />;
const ServerStretchDetails = ({ id }: { id: number }) => <StretchView stretch={useServerStretch(id)} />;

// Что за упражнение, не уходя с экрана — порт widgets/exercise-sheet/ExerciseSheet.tsx:
// замена на тренировке, состав комплекса дня
export const ExerciseSheet = ({ exercise, kind = 'exercise', onOpenChange, top, action, online }: ExerciseSheetProps) => {
  const Exercise = online ? ServerExerciseDetails : ExerciseDetails;
  const Stretch = online ? ServerStretchDetails : StretchDetails;

  return (
  <Sheet fullHeight open={exercise != null} onOpenChange={onOpenChange} title={exercise?.name} footer={action}>
    {top ? <View className="pb-4">{top}</View> : null}
    {exercise && (kind === 'exercise' ? <Exercise id={exercise.id} /> : <Stretch id={exercise.id} />)}
  </Sheet>
  );
};
