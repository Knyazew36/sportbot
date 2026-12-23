import SharedProgramPage from '@/pages/program-shared/SharedProgramPage';
import { AccountOnlyScreen } from '@/widgets/account-required/AccountRequired';

export default function Route() {
  return (
    <AccountOnlyScreen title="Программа" reason="Программу по ссылке копирует сервер: войди и открой ссылку ещё раз.">
      <SharedProgramPage />
    </AccountOnlyScreen>
  );
}
