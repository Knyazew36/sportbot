import { Redirect } from 'expo-router';
import { Check, Combine } from 'lucide-react-native';

import { useHasGuestRecords, useKnownUserId } from '@/shared/api';
import { ROUTES } from '@/shared/config/routes';
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Screen } from '@/shared/ui/kit/Screen';
import { ScreenTitle } from '@/shared/ui/kit/ScreenTitle';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftStickyFooter } from '@/shared/ui/kit/SoftStickyFooter';

import { OnlySettings } from './components/OnlySettings';
import { SideChoice } from './components/SideChoice';
import { eraseText } from './constants';
import { useGuestTransferFlow } from './model/use-guest-transfer-flow';

// В аккаунте уже есть данные: объединить с записями телефона или оставить что-то одно
const GuestTransferPage = () => {
  const hasRecords = useHasGuestRecords(useKnownUserId());
  const flow = useGuestTransferFlow();
  const { selected, phone, account } = flow;

  if (!hasRecords) return <Redirect href={ROUTES.TODAY} />;
  if (phone.data && !phone.data.guest.records) return <OnlySettings onDiscard={flow.discard} onLater={flow.later} />;

  return (
    <Screen
      fullscreen
      className="gap-6 pt-6 pb-8"
      footer={
        <SoftStickyFooter>
          {selected === 'merge' ? (
            // Ничего не стирает — подтверждать нечего
            <KeyButton icon={Combine} disabled={!account.data} onPress={flow.keep}>
              Объединить
            </KeyButton>
          ) : phone.data && account.data ? (
            <ConfirmAction
              // children подставит ConfirmAction — подпись та же, что и у самого действия
              trigger={<KeyButton icon={Check}>Оставить выбранное</KeyButton>}
              title="Оставить выбранное?"
              description={eraseText(selected, phone.data.guest, account.data, phone.data.accountPending)}
              confirmLabel="Стереть остальное"
              onConfirm={flow.keep}
            >
              Оставить выбранное
            </ConfirmAction>
          ) : (
            <KeyButton icon={Check} disabled>
              Оставить выбранное
            </KeyButton>
          )}
          <SoftButton variant="ghost" onPress={flow.later}>
            Решу позже
          </SoftButton>
        </SoftStickyFooter>
      }
    >
      <ScreenTitle title="В аккаунте уже есть данные" description="Можно объединить или оставить что-то одно." />
      <SoftQueryState query={account}>
        {(accountData) => (
          <SoftQueryState query={phone}>
            {(phoneData) => (
              <SideChoice phone={phoneData.guest} account={accountData} selected={selected} onSelect={flow.select} />
            )}
          </SoftQueryState>
        )}
      </SoftQueryState>
    </Screen>
  );
};

export default GuestTransferPage;
