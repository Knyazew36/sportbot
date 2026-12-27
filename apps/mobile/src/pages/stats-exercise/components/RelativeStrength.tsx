import { View } from 'react-native';

import { relativeStrength } from '@sportbot/api/lib/strength';
import { useBodyWeightStats } from '@/shared/local/entities/stats';
import { Poster, Text } from '@/shared/ui/kit/Typography';

/** Вес тела за год: последняя запись нужна, даже если взвешивались давно */
const WEIGHT_DAYS = 365;

const ratioText = (ratio: number) => ratio.toLocaleString('ru-RU', { maximumFractionDigits: 2 });

// Порт pages/stats-exercise/components/RelativeStrength.tsx. Метка и значение — соседи в View, а не вложенные
// Text: во вложенном Android берёт межстрочный строки и срезает выносные Oswald. Вес тела приватный — у друга блока нет
export const RelativeStrength = ({ e1rm }: { e1rm: number }) => {
  const weights = useBodyWeightStats(WEIGHT_DAYS);
  const bodyWeight = weights.data?.at(-1)?.value;
  const ratio = relativeStrength(e1rm, bodyWeight);
  if (ratio == null || bodyWeight == null) return null;

  return (
    <View className="flex-row flex-wrap items-baseline gap-1.5 px-2 pt-3">
      <Text size="sm" className="text-sb-ink/55">
        Относительно веса тела
      </Text>
      <Poster size="xs" className="text-sb-ink">
        {`×${ratioText(ratio)}`}
      </Poster>
      <Text size="sm" className="text-sb-ink/55">
        {`— при ${ratioText(bodyWeight)} кг`}
      </Text>
    </View>
  );
};
