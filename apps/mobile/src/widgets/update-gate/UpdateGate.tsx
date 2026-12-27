import Constants from 'expo-constants';
import { ArrowUp } from 'lucide-react-native';
import { Linking, View } from 'react-native';

import { useAppVersion } from '@sportbot/api/entities/app-version';

import { HAS_STORE_UPDATES, RUSTORE_PAGE_URL } from '@/features/app-update/rustore';
import { useStoreUpdate } from '@/features/app-update/use-store-update';
import { isOlderThan } from '@/features/app-update/version';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Poster, Text } from '@/shared/ui/kit/Typography';

// Обновления приложения: мягкое — через RuStore, а версию ниже минимальной закрываем целиком
export const UpdateGate = () => {
  useStoreUpdate();
  const { data } = useAppVersion(HAS_STORE_UPDATES);

  const version = Constants.expoConfig?.version;
  if (!HAS_STORE_UPDATES || !version || !data?.min || !isOlderThan(version, data.min)) return null;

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
