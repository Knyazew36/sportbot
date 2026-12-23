import { View } from 'react-native';

import { Button } from '@/shared/ui/kit/Button';
import { Screen, StickyFooter } from '@/shared/ui/kit/Screen';
import { Poster, Text } from '@/shared/ui/kit/Typography';

type OnlySettingsProps = { onDiscard: () => void; onLater: () => void };

export const OnlySettings = ({ onDiscard, onLater }: OnlySettingsProps) => (
  <Screen
    fullscreen
    footer={
      <StickyFooter className="flex-col items-stretch">
        <Button size="lg" block onPress={onDiscard}>
          Убрать с телефона
        </Button>
        <Button variant="ghost" block onPress={onLater}>
          Решу позже
        </Button>
      </StickyFooter>
    }
  >
    <View className="px-gutter gap-3">
      <Poster size="2xl">На телефоне только настройки</Poster>
      <Text tone="soft">Тренировок и программ без аккаунта нет. Аккаунт останется как есть.</Text>
    </View>
  </Screen>
);
