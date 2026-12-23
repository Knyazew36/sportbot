import { useMeEmailFlow } from '../model/use-me-email-flow';
import { CodeStep } from './CodeStep';
import { EmailStep } from './EmailStep';

type LinkEmailProps = { needsPassword: boolean; onDone: () => void };

export const LinkEmail = ({ needsPassword, onDone }: LinkEmailProps) => {
  const flow = useMeEmailFlow(onDone);

  return flow.step === 'email' ? (
    <EmailStep
      defaultEmail={flow.email}
      pending={flow.isSending}
      secondsLeft={flow.secondsLeft}
      onSubmit={flow.sendCode}
    />
  ) : (
    <CodeStep
      email={flow.email}
      needsPassword={needsPassword}
      pending={flow.isConfirming}
      sending={flow.isSending}
      secondsLeft={flow.secondsLeft}
      onSubmit={flow.confirmCode}
      onResend={flow.resend}
      onChangeEmail={flow.changeEmail}
    />
  );
};
