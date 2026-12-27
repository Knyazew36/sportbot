import { View } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { ArrowUpRight } from 'lucide-react-native';

import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';

import { KM_TEAM_URL } from '../model/developer';

// Связь — через сайт команды, во встроенном браузере. Ссылки на мессенджер в приложении нет
export const ContactPanel = () => (
  <View className="px-gutter">
    <Tile tone="accent" className="gap-4">
      <View className="gap-1.5">
        <Title size="xl">Напишите — обсудим</Title>
        <Text size="sm">Есть идея или задача? Предложим решение, сроки и бюджет.</Text>
      </View>
      <View className="gap-2">
        <SoftButton variant="primary" size="lg" iconRight={ArrowUpRight} onPress={() => void WebBrowser.openBrowserAsync(KM_TEAM_URL)}>
          km-team.ru
        </SoftButton>
      </View>
    </Tile>
  </View>
);
