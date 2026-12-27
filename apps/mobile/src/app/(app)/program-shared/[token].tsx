import SharedProgramPage from '@/pages/program-shared/SharedProgramPage';
import { Redirect, useLocalSearchParams } from 'expo-router';

import { ROUTES } from '@/shared/config/routes';
import { isLinkKey } from '@/shared/lib/open-link';
import { AccountOnlyScreen } from '@/widgets/account-required/AccountRequired';

export default function Route() {
  const { token } = useLocalSearchParams();
  // Прямая ссылка sportbot:// идёт мимо разбора развилки: чужой путь в запрос не пускаем
  if (!isLinkKey(token)) return <Redirect href={ROUTES.TODAY} />;

  return (
    <AccountOnlyScreen title="Программа" reason="Программу по ссылке копирует сервер: войди и открой ссылку ещё раз.">
      <SharedProgramPage />
    </AccountOnlyScreen>
  );
}
