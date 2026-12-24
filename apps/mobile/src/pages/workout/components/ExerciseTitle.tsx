import { View } from 'react-native';
import { TriangleAlert } from 'lucide-react-native';

import type { WorkoutItem } from '@sportbot/api/entities/workout';
import { toAssetUrl } from '@/shared/api';
import { haptic } from '@/shared/lib/haptics';
import { CatalogImage } from '@/shared/ui/kit/CatalogImage';
import { Icon } from '@/shared/ui/kit/Icon';
import { Pressable } from '@/shared/ui/kit/Pressable';
import { Rise } from '@/shared/ui/kit/Reveal';
import { Eyebrow, Poster, Text } from '@/shared/ui/kit/Typography';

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
  const caption = [view.status, label].filter(Boolean).join(' · ');

  return (
    <Rise>
      <View className="flex-row items-start gap-3">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Техника: ${item.name}`}
          onPress={() => {
            haptic.tap();
            onTechnique();
          }}
        >
          <CatalogImage src={toAssetUrl(item.imageUrl) ?? null} alt="" />
        </Pressable>
        <View className="min-w-0 flex-1 gap-1.5">
          {caption || item.muscles ? (
            <View className="flex-row flex-wrap gap-x-2">
              {caption ? <Eyebrow tone="default">{caption}</Eyebrow> : null}
              {item.muscles ? <Eyebrow>{item.muscles}</Eyebrow> : null}
            </View>
          ) : null}
          <Poster size="lg">{item.name}</Poster>
          {item.limitedZones.length > 0 && (
            <View className="flex-row items-center gap-1.5">
              <Icon as={TriangleAlert} className="size-3.5" />
              <Text size="xs" className="shrink">{`нагружает ${item.limitedZones.join(', ')}`}</Text>
            </View>
          )}
        </View>
      </View>
    </Rise>
  );
};
