import { useLinkState } from '@sportbot/api/entities/link';

import { QueryState } from '@/shared/ui/kit/QueryState';
import { Screen } from '@/shared/ui/kit/Screen';
import { TopBar } from '@/shared/ui/kit/ScreenHeader';

import { EmailContent } from './components/EmailContent';
import { leave } from './lib/leave';
import { cancelLinkDraft } from './lib/link-draft';
import { useEmailMode } from './model/use-email-mode';

// Почта как способ входа: не привязана — адрес и код, привязана — отвязка
const MeEmailPage = () => {
  const state = useLinkState();
  const { mode, pending } = useEmailMode(state);

  const back = () => {
    cancelLinkDraft();
    leave();
  };

  return (
    <Screen header={<TopBar title="Почта" back={back} />}>
      {mode && state.data ? (
        <EmailContent mode={mode} canUnlink={state.data.canUnlink.email} onDone={leave} />
      ) : (
        <QueryState query={pending}>{() => null}</QueryState>
      )}
    </Screen>
  );
};

export default MeEmailPage;
