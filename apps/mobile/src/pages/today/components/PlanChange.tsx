import { CalendarX, Shuffle } from 'lucide-react-native'
import { View } from 'react-native'

import { useIsGuest } from '@/shared/api'
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction'
import { SectionHead } from '@/shared/ui/kit/SectionHead'
import { SoftButton } from '@/shared/ui/kit/SoftButton'

type PlanChangeProps = {
  canPick: boolean
  onOpenOther: () => void
  onSkip: () => Promise<unknown>
}

// Два тихих действия в самом низу: нужны редко и не спорят с «Начать»
export const PlanChange = ({ canPick, onOpenOther, onSkip }: PlanChangeProps) => {
  const guest = useIsGuest()

  return (
    <View className='gap-3'>
      <SectionHead title='Планы поменялись?' />
      <View className='px-gutter flex-row items-stretch gap-2.5'>
        {/* Обе кнопки в одинаковых обёртках: flex-1 прямо на кнопке добавлял к доле её отступы, и она выходила шире */}
        <View className='min-w-0 flex-1'>
          <SoftButton
            icon={Shuffle}
            className='grow px-3'
            disabled={!canPick}
            onPress={onOpenOther}
          >
            Поменять
          </SoftButton>
        </View>
        <View className='min-w-0 flex-1'>
          <ConfirmAction
            title='Сегодня не будешь?'
            description={'Запишу пропуск'}
            confirmLabel='Записать пропуск'
            confirmVariant='default'
            onConfirm={onSkip}
            trigger={
              <SoftButton
                icon={CalendarX}
                className='grow px-3'
              />
            }
          >
            Пропущу
          </ConfirmAction>
        </View>
      </View>
    </View>
  )
}
