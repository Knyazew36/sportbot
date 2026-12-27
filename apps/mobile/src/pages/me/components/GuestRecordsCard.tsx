import { View } from 'react-native';
import { router } from 'expo-router';

import { ROUTES, routeHref } from '@/shared/config/routes';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';

// Вошли, а перенос отложили или он не прошёл
export const GuestRecordsCard = () => (
  <View className="px-gutter">
    <Tile tone="accent" className="gap-3">
      <View className="gap-1.5">
        <Title size="md">На этом телефоне</Title>
        <Text size="sm">На телефоне остались записи без аккаунта.</Text>
      </View>
      <SoftButton variant="primary" onPress={() => router.push(routeHref(ROUTES.GUEST_TRANSFER))}>
        Разобраться
      </SoftButton>
    </Tile>
  </View>
);
