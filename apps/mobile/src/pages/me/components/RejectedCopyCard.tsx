import { View } from 'react-native';
import { router } from 'expo-router';

import { ROUTES, routeHref } from '@/shared/config/routes';
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';

import { deleteKeptCopy } from '@/features/guest-transfer/kept';

// Перенос прошёл, но сервер принял не всё: копия записей телефона лежит, пока человек её не уберёт
export const RejectedCopyCard = ({ copyId }: { copyId: string }) => (
  <View className="px-gutter">
    <Tile tone="accent" className="gap-3">
      <View className="gap-1.5">
        <Title size="md">После переноса</Title>
        <Text size="sm">Не все записи с телефона дошли до сервера. Их копия лежит на телефоне.</Text>
      </View>
      <SoftButton
        variant="primary"
        onPress={() => router.push(routeHref(ROUTES.ME_SECTION, { section: 'offline' }))}
      >
        Что не принято
      </SoftButton>
      <ConfirmAction
        trigger={<SoftButton variant="ghost" />}
        title="Удалить копию?"
        description="Непринятые записи пропадут совсем. Вернуть их будет нельзя."
        confirmLabel="Удалить"
        onConfirm={() => deleteKeptCopy(copyId)}
      >
        Удалить копию
      </ConfirmAction>
    </Tile>
  </View>
);
