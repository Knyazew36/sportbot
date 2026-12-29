import { SlidersHorizontalIcon } from 'lucide-react'

import { useFasting } from '@sportbot/api/entities/fasting'
import { ROUTES } from '@/shared/config/paths'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Screen } from '@/shared/ui/kit/Screen'
import { SoftLink } from '@/shared/ui/kit/SoftButton'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'

import { FastingBoard } from './components/FastingBoard'

// Интервальное голодание: что сейчас, неделя, итоги и история. Режим и окно настраиваются на своём экране
const FastingPage = () => {
  const fasting = useFasting()

  return (
    <div className='sb-fast-scope flex flex-1 flex-col'>
    <Screen
      header={
        <SoftTopBar
          sticky
          backTo={ROUTES.TODAY}
          title='Интервальное голодание'
          action={
            fasting.data?.settings.enabled && (
              <SoftLink
                to={ROUTES.FASTING_SETUP}
                variant='tonal'
                size='icon'
                aria-label='Настроить режим'
              >
                <SlidersHorizontalIcon aria-hidden />
              </SoftLink>
            )
          }
        />
      }
      className='gap-6 pt-3'
    >
      <QueryScreen query={fasting}>{data => <FastingBoard data={data} />}</QueryScreen>
    </Screen>
    </div>
  )
}

export default FastingPage
