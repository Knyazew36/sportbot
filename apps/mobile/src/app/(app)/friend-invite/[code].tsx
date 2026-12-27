import FriendInvitePage from '@/pages/friend-invite/FriendInvitePage';
import { Redirect, useLocalSearchParams } from 'expo-router';

import { ROUTES } from '@/shared/config/routes';
import { isLinkKey } from '@/shared/lib/open-link';
import { AccountOnlyScreen } from '@/widgets/account-required/AccountRequired';

export default function Route() {
  const { code } = useLocalSearchParams();
  // Прямая ссылка sportbot:// идёт мимо разбора развилки: чужой путь в запрос не пускаем
  if (!isLinkKey(code)) return <Redirect href={ROUTES.TODAY} />;

  return (
    <AccountOnlyScreen title="Приглашение" reason="Друзья есть только у аккаунта: войди и открой ссылку ещё раз.">
      <FriendInvitePage />
    </AccountOnlyScreen>
  );
}
