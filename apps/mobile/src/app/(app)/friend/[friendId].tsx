import FriendPage from '@/pages/friend/FriendPage';
import { AccountOnlyScreen } from '@/widgets/account-required/AccountRequired';

export default function Route() {
  return (
    <AccountOnlyScreen title="Друг" reason="Друзья видят тренировки друг друга только через сервер.">
      <FriendPage />
    </AccountOnlyScreen>
  );
}
