import MyEntriesPage from '@/pages/library-mine/MyEntriesPage';
import { AccountOnlyScreen } from '@/widgets/account-required/AccountRequired';

export default function Route() {
  return (
    <AccountOnlyScreen title="Мои записи" reason="Свои упражнения и растяжки хранятся в аккаунте.">
      <MyEntriesPage />
    </AccountOnlyScreen>
  );
}
