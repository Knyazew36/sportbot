import TemplatePage from '@/pages/program-template/TemplatePage';
import { AccountOnlyScreen } from '@/widgets/account-required/AccountRequired';

export default function Route() {
  return (
    <AccountOnlyScreen title="Программа" reason="Каталог программ загружается с сервера.">
      <TemplatePage />
    </AccountOnlyScreen>
  );
}
