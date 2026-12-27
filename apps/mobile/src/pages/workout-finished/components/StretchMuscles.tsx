import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { pluralize } from '@front-cmdt/utils/pluralize';

import type { CooldownStretch } from '@sportbot/api/entities/workout';
import { capitalize } from '@/shared/lib/format';
import { STRETCH_FORMS } from '@/shared/lib/plural-forms';
import { SLIDE } from '@/shared/ui/kit/motion';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { Tile } from '@/shared/ui/kit/Tile';
import { Poster, Text } from '@/shared/ui/kit/Typography';

import { countMuscles, MUSCLE_FORMS, VISIBLE } from '../model/count-muscles';

// Полоса «потягивается» от нуля — само движение и есть растяжка
const Bar = ({ share, index }: { share: number; index: number }) => {
  const still = useReducedMotion();
  const scale = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    if (still) return;
    scale.set(withDelay(250 + index * 70, withTiming(1, SLIDE)));
  }, [index, scale, still]);
  const style = useAnimatedStyle(() => ({ transform: [{ scaleX: scale.value }] }));
  return (
    // Дорожка: разметка под полосой — сколько растяжек могло бы быть у самой проработанной мышцы
    <View className="bg-sb-ink/10 h-2.5 w-16 shrink-0 overflow-hidden rounded-full">
      <Animated.View
        className="bg-sb-blue absolute top-0 bottom-0 left-0 rounded-full"
        style={[{ width: `${share * 100}%`, transformOrigin: 'left' }, style]}
      />
    </View>
  );
};

// Что растянет заминка: каждая мышца — дорожка, полоса тянется на столько, сколько на неё растяжек.
// Полосы «потягиваются» по очереди
export const StretchMuscles = ({ stretches }: { stretches: CooldownStretch[] }) => {
  const muscles = countMuscles(stretches);
  if (!muscles.length) return null;

  const shown = muscles.slice(0, VISIBLE);
  const rest = muscles.length - shown.length;
  const max = shown[0]!.count;

  return (
    <SoftSection title="Растянем то, что работало" aside={pluralize(muscles.length, [...MUSCLE_FORMS])}>
      <Tile className="gap-1">
        {shown.map((m, i) => (
          <View key={m.name} className="min-h-10 flex-row items-center gap-3">
            <Text className="min-w-0 flex-1" numberOfLines={1}>
              {capitalize(m.name)}
            </Text>
            <Bar share={m.count / max} index={i} />
            <Poster
              size="xs"
              numeric
              className="w-6 shrink-0 text-right"
              accessibilityLabel={pluralize(m.count, STRETCH_FORMS)}
            >
              {String(m.count)}
            </Poster>
          </View>
        ))}
        {rest > 0 && (
          <Text size="sm" className="text-sb-ink/55">
            и ещё {pluralize(rest, [...MUSCLE_FORMS])}
          </Text>
        )}
      </Tile>
    </SoftSection>
  );
};
