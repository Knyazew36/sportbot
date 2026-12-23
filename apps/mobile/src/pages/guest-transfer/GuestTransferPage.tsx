import { View } from 'react-native';
import { Redirect } from 'expo-router';

import { useHasGuestRecords, useKnownUserId } from '@/shared/api';
import { ROUTES } from '@/shared/config/routes';
import { Button } from '@/shared/ui/kit/Button';
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';
import { QueryState } from '@/shared/ui/kit/QueryState';
import { Screen, StickyFooter } from '@/shared/ui/kit/Screen';
import { Poster, Text } from '@/shared/ui/kit/Typography';

import { OnlySettings } from './components/OnlySettings';
import { SideChoice } from './components/SideChoice';
import { eraseText } from './constants';
import { useGuestTransferFlow } from './model/use-guest-transfer-flow';

// В аккаунте уже есть данные: оставить можно что-то одно
const GuestTransferPage = () => {
  const hasRecords = useHasGuestRecords(useKnownUserId());
  const flow = useGuestTransferFlow();
  const { selected, phone, account } = flow;

  if (!hasRecords) return <Redirect href={ROUTES.TODAY} />;
  if (phone.data && !phone.data.guest.records) return <OnlySettings onDiscard={flow.discard} onLater={flow.later} />;

  return (
    <Screen
      fullscreen
      footer={
        <StickyFooter className="flex-col items-stretch">
          {selected && phone.data && account.data ? (
            <ConfirmAction
              trigger={<Button size="lg" block />}
              title="Оставить выбранное?"
              description={eraseText(selected, phone.data.guest, account.data, phone.data.accountPending)}
              confirmLabel="Стереть остальное"
              onConfirm={flow.keep}
            >
              Оставить выбранное
            </ConfirmAction>
          ) : (
            <Button size="lg" block disabled>
              Оставить выбранное
            </Button>
          )}
          <Button variant="ghost" block onPress={flow.later}>
            Решу позже
          </Button>
        </StickyFooter>
      }
    >
      <View className="px-gutter gap-3">
        <Poster size="2xl">В аккаунте уже есть данные</Poster>
        <Text tone="soft">Оставить можно одно.</Text>
      </View>
      <QueryState query={account}>
        {(accountData) => (
          <QueryState query={phone}>
            {(phoneData) => (
              <SideChoice phone={phoneData.guest} account={accountData} selected={selected} onSelect={flow.select} />
            )}
          </QueryState>
        )}
      </QueryState>
    </Screen>
  );
};

export default GuestTransferPage;
