import { View } from 'react-native';

import type { WorkoutItem } from '@sportbot/api/entities/workout';
import { Text } from '@/shared/ui/kit/Typography';
import type { EditingSet } from '@/widgets/workout/EditSetSheet';
import { SetList } from '@/widgets/workout/SetList';

import { useExerciseSheets } from '../model/use-exercise-sheets';
import { useExerciseView } from '../model/use-exercise-view';

import { BlockTitle } from './BlockTitle';
import { ExerciseNow } from './ExerciseNow';
import { ExerciseSheets } from './ExerciseSheets';
import { ExerciseTitle } from './ExerciseTitle';
import { ExerciseTools } from './ExerciseTools';

type ExerciseScreenProps = {
  item: WorkoutItem;
  onEdit: (editing: EditingSet) => void;
  /** Записать подход без таймера */
  onAdd: () => void;
  /** Карточка в ленте суперсета: «A1 из 2», число мельче */
  label?: string;
};

// Экран одного упражнения, сверху вниз по частоте взгляда: что за упражнение → что делать в подходе →
// действия → сделанное сегодня. Одна раскладка и для одиночного упражнения, и для карточки суперсета
export const ExerciseScreen = ({ item, onEdit, onAdd, label }: ExerciseScreenProps) => {
  const view = useExerciseView(item);
  const sheets = useExerciseSheets();

  return (
    <>
      <ExerciseTitle item={item} view={view} label={label} onTechnique={sheets.openTechnique} />
      <ExerciseNow item={item} view={view} compact={!!label} onHistory={sheets.openHistory} onWhy={sheets.openTarget} />
      <ExerciseTools item={item} onTechnique={sheets.openTechnique} />
      <SetList
        item={item}
        onEdit={onEdit}
        onAdd={onAdd}
        heading={
          <View className="px-2">
            <BlockTitle
              title="Подходы"
              right={
                <Text size="sm" tone="muted" className="tabular-nums">{`${item.sets.length} из ${item.plannedSets}`}</Text>
              }
            />
          </View>
        }
      />
      <ExerciseSheets item={item} sheets={sheets} target={view.target} />
    </>
  );
};
