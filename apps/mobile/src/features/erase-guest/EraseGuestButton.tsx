import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';
import { SoftButton } from '@/shared/ui/kit/SoftButton';

import { eraseGuestData } from './erase-guest';

export const EraseGuestButton = () => (
  <ConfirmAction
    trigger={<SoftButton variant="danger" />}
    title="Стереть данные с телефона?"
    description="Программы, тренировки и настройки пропадут. Вернуть их будет нельзя."
    confirmLabel="Стереть"
    onConfirm={eraseGuestData}
  >
    Стереть данные с телефона
  </ConfirmAction>
);
