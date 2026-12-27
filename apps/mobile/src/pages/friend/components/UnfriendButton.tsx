import { View } from 'react-native';
import { UserMinus } from 'lucide-react-native';

import { type FriendProfile, useUnfriend } from '@sportbot/api/entities/social';

import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';
import { SoftButton } from '@/shared/ui/kit/SoftButton';

type UnfriendButtonProps = {
  friend: FriendProfile;
  onDone: () => void;
};

// Удаление из друзей: уведомления нет, статистика пропадает у обоих, копии программ остаются
export const UnfriendButton = ({ friend, onDone }: UnfriendButtonProps) => {
  const unfriend = useUnfriend();
  return (
    <View className="px-gutter">
      <ConfirmAction
        trigger={<SoftButton variant="danger" icon={UserMinus} />}
        title={`Удалить ${friend.displayName} из друзей?`}
        description="Уведомление не придёт. Статистика пропадёт у вас обоих, копии программ останутся."
        confirmLabel="Удалить"
        onConfirm={() => unfriend.mutateAsync(friend.id).then(onDone)}
      >
        Удалить из друзей
      </ConfirmAction>
    </View>
  );
};
