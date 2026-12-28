import { Ban, RotateCcw } from 'lucide-react-native';

import { type AdminUserDetail, useBlockUser, useUnblockUser } from '@sportbot/api/entities/admin';

import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';
import { SoftButton } from '@/shared/ui/kit/SoftButton';

export const BlockAction = ({ user }: { user: AdminUserDetail }) => {
  const block = useBlockUser();
  const unblock = useUnblockUser();

  return (
    <ConfirmAction
      trigger={
        <SoftButton variant={user.blocked ? 'tonal' : 'danger'} size="lg" icon={user.blocked ? RotateCcw : Ban} />
      }
      title={user.blocked ? `Разблокировать ${user.displayName}?` : `Заблокировать ${user.displayName}?`}
      description={
        user.blocked
          ? 'Пользователь снова сможет открыть приложение и писать боту.'
          : 'Приложение покажет «Доступ закрыт», бот перестанет отвечать. Данные сохранятся.'
      }
      confirmLabel={user.blocked ? 'Разблокировать' : 'Заблокировать'}
      confirmVariant={user.blocked ? 'default' : 'destructive'}
      onConfirm={() => (user.blocked ? unblock.mutateAsync(user.id) : block.mutateAsync(user.id))}
    >
      {user.blocked ? 'Разблокировать' : 'Заблокировать'}
    </ConfirmAction>
  );
};
