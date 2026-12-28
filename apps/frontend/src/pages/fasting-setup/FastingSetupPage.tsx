import { CheckIcon } from 'lucide-react'

import { useFasting } from '@sportbot/api/entities/fasting'
import { TurnOffFasting } from '@/features/turn-off-fasting/TurnOffFasting'
import { ROUTES } from '@/shared/config/paths'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Screen, StickyFooter } from '@/shared/ui/kit/Screen'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'

import { SetupForm } from './components/SetupForm'
import { FORM_ID } from './model/options'

// Настройка интервального голодания: режим и окно на круге суток, напоминания, правило серии
const FastingSetupPage = () => {
  const fasting = useFasting()
  const enabled = fasting.data?.settings.enabled

  return (
    <div className='sb-fast-scope flex flex-1 flex-col'>
    <Screen
      header={
        <SoftTopBar
          sticky
          // До первого включения экрана голодания ещё нет — возвращаемся на главную
          backTo={enabled ? ROUTES.FASTING : ROUTES.TODAY}
          title='Интервальное голодание'
        />
      }
      footer={
        fasting.data && (
          <StickyFooter className='block'>
            <KeyButton
              type='submit'
              form={FORM_ID}
              tone='blue'
              icon={CheckIcon}
            >
              {enabled ? 'Сохранить' : 'Включить'}
            </KeyButton>
          </StickyFooter>
        )
      }
      className='gap-8 pt-3'
    >
      <QueryScreen query={fasting}>
        {data => (
          <>
            <SetupForm settings={data.settings} />
            {data.settings.enabled && (
              <div className='px-gutter flex flex-col'>
                <TurnOffFasting />
              </div>
            )}
          </>
        )}
      </QueryScreen>
    </Screen>
    </div>
  )
}

export default FastingSetupPage
