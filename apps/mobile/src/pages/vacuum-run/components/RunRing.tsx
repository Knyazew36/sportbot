import { useWindowDimensions, View } from 'react-native';

import { Ring } from '@/shared/ui/kit/Ring';
import { Clock, Text } from '@/shared/ui/kit/Typography';

const SIZE = 280;
/** На низком экране кольцо меньше: под ним должна уместиться подсказка, прокрутки тут нет */
const HEIGHT_SHARE = 0.36;

type RunRingProps = {
  value: number;
  caption: string;
  /** Заполнение сейчас и к чему дуга идёт за оставшееся время */
  fill: number;
  to: number;
  ms: number;
  color: string;
};

// Большая цифра в кольце: читается лёжа на вытянутой руке
export const RunRing = ({ value, caption, fill, to, ms, color }: RunRingProps) => {
  const { height } = useWindowDimensions();
  const size = Math.min(SIZE, Math.round(height * HEIGHT_SHARE));

  return (
    <View className="shrink-0" style={{ width: size, height: size }}>
      <Ring value={fill} sweep={{ to, ms }} size={size} stroke={10} bar={color} />
      <View className="absolute inset-0 items-center justify-center gap-1">
        <Clock size="display">{String(value)}</Clock>
        <Text size="md" className="text-sb-ink/55">
          {caption}
        </Text>
      </View>
    </View>
  );
};
