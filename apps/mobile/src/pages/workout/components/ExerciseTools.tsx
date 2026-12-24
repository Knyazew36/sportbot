import { View } from 'react-native';
import { BookOpen, Repeat2 } from 'lucide-react-native';

import type { WorkoutItem } from '@sportbot/api/entities/workout';
import { ROUTES } from '@/shared/config/routes';
import { Button } from '@/shared/ui/kit/Button';
import { ButtonLink } from '@/shared/ui/kit/ButtonLink';
import { Rise } from '@/shared/ui/kit/Reveal';

type ExerciseToolsProps = {
  item: WorkoutItem;
  onTechnique: () => void;
};

// Действия с упражнением одним рядом: всегда на одном месте, одинаково у одиночного упражнения и в суперсете
export const ExerciseTools = ({ item, onTechnique }: ExerciseToolsProps) => (
  <Rise>
    <View className="flex-row gap-3">
      <View className="flex-1">
        <Button variant="outline" size="sm" block icon={BookOpen} onPress={onTechnique}>
          Техника
        </Button>
      </View>
      <View className="flex-1">
        <ButtonLink
          href={{ pathname: ROUTES.WORKOUT_REPLACE, params: { itemId: String(item.id) } }}
          // Упражнение нагружает зону с ограничением — замена подсвечена, отдельной кнопки-предупреждения нет
          variant={item.limitedZones.length > 0 ? 'alert' : 'outline'}
          size="sm"
          block
          icon={Repeat2}
        >
          Заменить
        </ButtonLink>
      </View>
    </View>
  </Rise>
);
