import { WifiOffIcon } from 'lucide-react'

import { ROUTES } from '@/shared/config/paths'
import { Screen } from '@/shared/ui/kit/Screen'
import { ScreenState } from '@/shared/ui/kit/ScreenState'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'

type EmptyWorkoutProps = {
  title: string
  online: boolean
  onDiscard: () => void
}

// В тренировке не осталось упражнений: остаётся только отменить её
export const EmptyWorkout = ({ title, online, onDiscard }: EmptyWorkoutProps) => (
  <Screen
    header={
      <SoftTopBar
        sticky
        backTo={ROUTES.TODAY}
        title={title}
      />
    }
    className='px-gutter'
  >
    <ScreenState
      state='empty'
      title='В тренировке нет упражнений'
      description='Добавь упражнения в программе или отмени тренировку.'
      action={
        <SoftButton
          variant='danger'
          // Отмена удаляет тренировку на сервере — без сети её не сделать
          disabled={!online}
          onClick={onDiscard}
        >
          {!online && <WifiOffIcon aria-label='Нет сети' />}
          Отменить тренировку
        </SoftButton>
      }
    />
  </Screen>
)
