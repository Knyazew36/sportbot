import { View } from 'react-native';
import { Check } from 'lucide-react-native';

import { cn } from '@/shared/lib/utils';
import { Icon } from '@/shared/ui/kit/Icon';
import { Text, Title } from '@/shared/ui/kit/Typography';

const SIDES = ['Правая', 'Левая'] as const;

// Какую сторону тянем сейчас. Крупно над названием, а не значком на картинке:
// на низком экране картинка скрыта, и сторона пропадала вместе с ней.
// Цвет текста задаём самим подписям: в RN он не наследуется от пилюли
export const SideTrack = ({ side }: { side: 1 | 2 }) => (
  <View>
    <Text size="xs" tone="muted" className="mb-2 px-1">
      Сторона {side} из 2
    </Text>
    <View className="flex-row gap-2">
      {SIDES.map((label, i) => {
        const n = i + 1;
        const tone = n === side ? 'text-sb-paper' : n < side ? 'text-sb-ink/55' : 'text-sb-ink/40';
        return (
          <View
            key={label}
            className={cn('h-12 flex-1 flex-row items-center justify-center gap-1.5 rounded-full', n === side ? 'bg-sb-blue' : 'bg-sb-ink/6')}
          >
            {n < side && <Icon as={Check} className={cn('size-4', tone)} strokeWidth={2.5} />}
            <Title size="sm" className={tone}>
              {label}
            </Title>
          </View>
        );
      })}
    </View>
  </View>
);
