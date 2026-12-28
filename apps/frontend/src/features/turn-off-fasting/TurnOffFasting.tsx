import { useNavigate } from 'react-router'

import { useUpdateFastingSettings } from '@sportbot/api/entities/fasting'
import { ROUTES } from '@/shared/config/paths'
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction'
import { SoftButton } from '@/shared/ui/kit/SoftButton'

// Выключение голодания: запрос и уход на главную. Нужно и на экране голодания, и в настройке — иначе его не найти.
// История остаётся, но кнопки красные: действие убирает голодание с главной и напоминания, случайно его жать нельзя
export const TurnOffFasting = () => {
  const update = useUpdateFastingSettings()
  const navigate = useNavigate()

  return (
    <ConfirmAction
      trigger={
        <SoftButton
          variant='danger'
          size='lg'
        />
      }
      title='Выключить голодание?'
      description='Голодание и напоминания пропадут с главной. История останется — включить снова можно в профиле, в разделе «Тело».'
      confirmLabel='Выключить'
      onConfirm={() => update.mutateAsync({ enabled: false }).then(() => navigate(ROUTES.TODAY))}
    >
      Выключить голодание
    </ConfirmAction>
  )
}
