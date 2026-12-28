import { ArrowUp } from 'lucide-react-native';
import { Linking, View } from 'react-native';

import { RUSTORE_PAGE_URL } from '@/features/app-update/rustore';
import { useAppUpdate } from '@/features/app-update/use-app-update';
import { useStoreUpdate } from '@/features/app-update/use-store-update';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Poster, Text } from '@/shared/ui/kit/Typography';

// Обновления приложения: мягкое — через RuStore, а версию ниже минимальной закрываем целиком
export const UpdateGate = () => {
  useStoreUpdate();
  const { required } = useAppUpdate();
  if (!required) return null;

  return (
    <View className="bg-sb-paper absolute inset-0 justify-center gap-4 px-6">
      <Poster size="lg">Обновите приложение</Poster>
      <Text>Эта версия больше не поддерживается. Тренировки и записи на телефоне сохранятся.</Text>
      <KeyButton icon={ArrowUp} onPress={() => void Linking.openURL(RUSTORE_PAGE_URL)}>
        Обновить в RuStore
      </KeyButton>
    </View>
  );
};
