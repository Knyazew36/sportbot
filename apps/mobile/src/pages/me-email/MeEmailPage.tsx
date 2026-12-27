import { useLinkState } from '@sportbot/api/entities/link';

import { Screen } from '@/shared/ui/kit/Screen';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';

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
    <Screen header={<SoftTopBar title="Почта" onBack={back} />} className="gap-4 pt-3">
      {mode && state.data ? (
        <EmailContent mode={mode} canUnlink={state.data.canUnlink.email} onDone={leave} />
      ) : (
        <SoftQueryState query={pending}>{() => null}</SoftQueryState>
      )}
    </Screen>
  );
};

export default MeEmailPage;
