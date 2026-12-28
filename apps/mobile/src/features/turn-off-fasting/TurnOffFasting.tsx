import { router } from 'expo-router';

import { ROUTES } from '@/shared/config/routes';
import { useUpdateFastingSettings } from '@/shared/local/entities/fasting';
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';
import { SoftButton } from '@/shared/ui/kit/SoftButton';

// Выключение голодания: запись и уход на главную. Нужно и на экране голодания, и в настройке — иначе его не найти.
// История остаётся, но кнопки красные: действие убирает голодание с главной и напоминания, случайно его жать нельзя
export const TurnOffFasting = () => {
  const update = useUpdateFastingSettings();

  return (
    <ConfirmAction
      trigger={<SoftButton variant="danger" size="lg" />}
      title="Выключить голодание?"
      description="Голодание и напоминания пропадут с главной. История останется — включить снова можно в профиле, в разделе «Тело»."
      confirmLabel="Выключить"
      // dismissTo, а не push: экраны голодания снимаются со стека, второй «Сегодня» поверх не нужен
      onConfirm={() => update.mutateAsync({ enabled: false }).then(() => router.dismissTo(ROUTES.TODAY))}
    >
      Выключить голодание
    </ConfirmAction>
  );
};
