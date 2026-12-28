import { router } from 'expo-router';
import { MessageCircle, Send } from 'lucide-react-native';
import { View } from 'react-native';

import { useAppSettings } from '@sportbot/api/entities/app-settings';
import type { MessengerProvider } from '@sportbot/api/entities/session';

import { VkIdButton } from '@/features/vk-id-login/VkIdButton';
import { VK_ID_AVAILABLE } from '@/features/vk-id-login/vk-id';
import { ROUTES } from '@/shared/config/routes';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { LegalNotice } from '@/widgets/legal-links/LegalNotice';

import { AuthDivider } from './AuthDivider';
import { setPendingLogin } from './pending-login';
import { useOpenMessengerLogin } from './use-open-messenger-login';

// Вход и регистрация через VK ID или бота — одно действие: аккаунта нет, он заведётся сам
export const MessengerButtons = () => {
  const messenger = useOpenMessengerLogin();
  const showTelegram = useAppSettings().data?.showTelegram ?? false;

  // Один тап: ссылка → сразу мессенджер, а этот стек уже ждёт подтверждения на экране статуса
  const openMessenger = (provider: MessengerProvider) =>
    messenger.open(provider, (data) => {
      setPendingLogin(provider, data);
      router.push({ pathname: ROUTES.MESSENGER_LOGIN, params: { provider } });
    });

  return (
    <>
      {VK_ID_AVAILABLE ? <VkIdButton /> : null}
      <AuthDivider>или через бота</AuthDivider>
      <View className="flex-row gap-2">
        {showTelegram ? (
          <SoftButton
            icon={Send}
            className="flex-1"
            loading={messenger.pendingProvider === 'telegram'}
            disabled={!!messenger.pendingProvider}
            onPress={() => openMessenger('telegram')}
          >
            Telegram
          </SoftButton>
        ) : null}
        <SoftButton
          icon={MessageCircle}
          className="flex-1"
          loading={messenger.pendingProvider === 'max'}
          disabled={!!messenger.pendingProvider}
          onPress={() => openMessenger('max')}
        >
          MAX
        </SoftButton>
      </View>
      <LegalNotice lead={`Входя через ${VK_ID_AVAILABLE ? 'VK или бота' : 'бота'}, я даю согласие на`} />
    </>
  );
};
