import TemplatesPage from '@/pages/program-templates/TemplatesPage';
import { AccountOnlyScreen } from '@/widgets/account-required/AccountRequired';

export default function Route() {
  return (
    <AccountOnlyScreen title="Каталог" reason="Каталог программ загружается с сервера.">
      <TemplatesPage />
    </AccountOnlyScreen>
  );
}
