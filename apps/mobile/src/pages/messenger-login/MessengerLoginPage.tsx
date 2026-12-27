import { View } from 'react-native';
import { router } from 'expo-router';
import { RefreshCw, Send } from 'lucide-react-native';

import { MESSENGER_NAME } from '@/features/messenger-login/use-open-messenger-login';
import { getApiErrorMessage } from '@/shared/api';
import { LayoutAuth } from '@/shared/layouts/layout-auth/LayoutAuth';
import { ErrorText } from '@/shared/ui/kit/ErrorText';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { Text } from '@/shared/ui/kit/Typography';

import { useMessengerLoginFlow } from './model/use-messenger-login-flow';

// Ожидание подтверждения: мессенджер уже открыт с экрана входа, здесь поллинг статуса каждые 2 с
// (пауза в фоне, перечитывание при возврате — focusManager). При confirmed токен сохранён — гварды уводят дальше
const MessengerLoginPage = () => {
  const flow = useMessengerLoginFlow();
  const providerName = MESSENGER_NAME[flow.provider];

  return (
    <LayoutAuth
      title={`Вход через ${providerName}`}
      icon={Send}
      lead="Без пароля"
      description="Подтвердите вход кнопкой в чате с ботом и вернитесь сюда — войдём автоматически."
    >
      <View className="gap-4">
        {flow.startError && <ErrorText>{getApiErrorMessage(flow.startError)}</ErrorText>}
        {flow.state === 'rejected' && <ErrorText>Вход отклонён</ErrorText>}
        {flow.state === 'expired' && <ErrorText>Ссылка устарела — запросите новую</ErrorText>}
        <Text size="sm" className="text-sb-ink/55 text-center">
          {flow.state === 'confirmed' ? 'Вход подтверждён…' : 'Ждём подтверждения в чате с ботом…'}
        </Text>
        <KeyButton icon={Send} disabled={!flow.canReopen || flow.isRefreshing} onPress={flow.reopen}>
          Открыть {providerName}
        </KeyButton>
        <SoftButton variant="tonal" icon={RefreshCw} loading={flow.isRefreshing} onPress={flow.refresh}>
          Обновить ссылку
        </SoftButton>
        <SoftButton variant="ghost" onPress={() => router.back()}>
          Назад
        </SoftButton>
      </View>
    </LayoutAuth>
  );
};

export default MessengerLoginPage;
