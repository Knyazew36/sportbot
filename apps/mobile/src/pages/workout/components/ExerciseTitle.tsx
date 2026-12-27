import { View } from 'react-native';
import { TriangleAlert } from 'lucide-react-native';

import type { WorkoutItem } from '@sportbot/api/entities/workout';
import { toAssetUrl } from '@/shared/api';
import { haptic } from '@/shared/lib/haptics';
import { Icon } from '@/shared/ui/kit/Icon';
import { MediaTile } from '@/shared/ui/kit/MediaTile';
import { Rise } from '@/shared/ui/kit/Reveal';
import { Text, Title } from '@/shared/ui/kit/Typography';

import type { ExerciseView } from '../model/use-exercise-view';

type ExerciseTitleProps = {
  item: WorkoutItem;
  view: ExerciseView;
  /** Карточка в ленте суперсета: «A1 из 2» */
  label?: string;
  onTechnique: () => void;
};

// Что за упражнение, одной строкой: миниатюра вместо обложки — узнать хватает, а первый экран остаётся подходу.
// Крупные фото — в «Технике», миниатюра открывает её же
export const ExerciseTitle = ({ item, view, label, onTechnique }: ExerciseTitleProps) => {
  const caption = [view.status, label, item.muscles].filter(Boolean).join(', ');

  return (
    <Rise>
      <View className="flex-row items-center gap-3">
        <MediaTile
          className="size-16"
          src={toAssetUrl(item.imageUrl) ?? null}
          alt={`Техника: ${item.name}`}
          onPress={() => {
            haptic.tap();
            onTechnique();
          }}
        />
        <View className="min-w-0 flex-1 gap-1">
          <Title size="xl" className="text-sb-ink">
            {item.name}
          </Title>
          {caption ? (
            <Text size="xs" tone="muted">
              {caption}
            </Text>
          ) : null}
          {item.limitedZones.length > 0 && (
            <View className="flex-row items-center gap-1.5">
              <Icon as={TriangleAlert} className="text-sb-ink size-3.5" />
              <Text size="xs" className="text-sb-ink shrink">{`нагружает ${item.limitedZones.join(', ')}`}</Text>
            </View>
          )}
        </View>
      </View>
    </Rise>
  );
};
