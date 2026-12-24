import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Eyebrow, Poster, Text } from '@/shared/ui/kit/Typography';
import { cn } from '@/shared/lib/utils';

type BotPreviewProps = {
  morningTime: string;
  eveningTime: string;
  /** Выбрано «не надо»: сообщения гаснут */
  muted: boolean;
};

// Вместо пояснения — сами сообщения бота, которые придут в тренировочный день
export const BotPreview = ({ morningTime, eveningTime, muted }: BotPreviewProps) => (
  <View className={cn('gap-3', muted && 'opacity-45')}>
    {[
      { time: morningTime, text: 'Сегодня по плану тренировка', side: 'self-start' },
      { time: eveningTime, text: 'Как прошло?', side: 'self-end' },
    ].map((message, i) => (
      <Animated.View key={message.text} entering={FadeInDown.delay(150 + i * 120).duration(300)}>
        <View className={cn('border-foreground max-w-[85%] flex-row items-center gap-3 border-[1.5px] px-4 py-3', message.side)}>
          <Poster size="md" tone="primary">
            {message.time}
          </Poster>
          <Text className="shrink">{message.text}</Text>
        </View>
      </Animated.View>
    ))}
    <Eyebrow className="text-center">{muted ? 'бот не будет писать' : 'так будет выглядеть'}</Eyebrow>
  </View>
);
