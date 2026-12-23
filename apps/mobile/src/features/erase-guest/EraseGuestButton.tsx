import { Button } from '@/shared/ui/kit/Button';
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';
import { ScreenSection } from '@/shared/ui/kit/ScreenSection';

import { eraseGuestData } from './erase-guest';

export const EraseGuestButton = () => (
  <ScreenSection>
    <ConfirmAction
      trigger={<Button variant="destructive" block />}
      title="Стереть данные с телефона?"
      description="Программы, тренировки и настройки пропадут. Вернуть их будет нельзя."
      confirmLabel="Стереть"
      onConfirm={eraseGuestData}
    >
      Стереть данные с телефона
    </ConfirmAction>
  </ScreenSection>
);
