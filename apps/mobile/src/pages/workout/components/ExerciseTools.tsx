import { View } from 'react-native';
import { BookOpen, Repeat2 } from 'lucide-react-native';

import type { WorkoutItem } from '@sportbot/api/entities/workout';
import { ROUTES } from '@/shared/config/routes';
import { SoftButton, SoftLink } from '@/shared/ui/kit/SoftButton';
import { Rise } from '@/shared/ui/kit/Reveal';

type ExerciseToolsProps = {
  item: WorkoutItem;
  onTechnique: () => void;
};

// Действия с упражнением одним рядом: всегда на одном месте, одинаково у одиночного упражнения и в суперсете
export const ExerciseTools = ({ item, onTechnique }: ExerciseToolsProps) => (
  <Rise>
    <View className="flex-row gap-2">
      <SoftButton className="flex-1 px-4" icon={BookOpen} onPress={onTechnique}>
        Техника
      </SoftButton>
      <SoftLink
        to={{ pathname: ROUTES.WORKOUT_REPLACE, params: { itemId: String(item.id) } }}
        // Упражнение нагружает зону с ограничением — замена подсвечена, отдельной кнопки-предупреждения нет
        variant={item.limitedZones.length > 0 ? 'primary' : 'outline'}
        className="flex-1 px-4"
        icon={Repeat2}
      >
        Заменить
      </SoftLink>
    </View>
  </Rise>
);
