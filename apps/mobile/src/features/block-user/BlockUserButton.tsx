import { Ban } from 'lucide-react-native';

import { useBlockUser } from '@sportbot/api/entities/user-block';

import { Button } from '@/shared/ui/kit/Button';
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';

type BlockUserButtonProps = {
  userId: number;
  name: string;
  onDone: () => void;
};

export const BlockUserButton = ({ userId, name, onDone }: BlockUserButtonProps) => {
  const block = useBlockUser();
  return (
    <ConfirmAction
      trigger={<Button variant="destructive" block icon={Ban} />}
      title={`Заблокировать ${name}?`}
      description="Программы этого человека пропадут из каталога, дружба разорвётся. Разблокировать можно в разделе «Друзья»."
      confirmLabel="Заблокировать"
      onConfirm={() => block.mutateAsync(userId).then(onDone)}
    >
      Заблокировать
    </ConfirmAction>
  );
};
