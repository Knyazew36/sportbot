import { View } from 'react-native';
import { router } from 'expo-router';
import { LogIn } from 'lucide-react-native';

import { ROUTES } from '@/shared/config/routes';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';

// На месте карточки профиля: аккаунта нет, и человек должен знать, чем рискует
export const GuestCard = () => (
  <View className="px-gutter">
    <Tile className="gap-4">
      <View className="gap-1.5">
        <Title size="xl" accessibilityRole="header">
          Без аккаунта
        </Title>
        <Text size="sm" className="text-sb-ink/70">
          Данные только на этом телефоне. Потеряешь телефон, потеряешь историю.
        </Text>
      </View>
      <KeyButton icon={LogIn} onPress={() => router.push(ROUTES.LOGIN)}>
        Сохранить в аккаунт
      </KeyButton>
    </Tile>
  </View>
);
