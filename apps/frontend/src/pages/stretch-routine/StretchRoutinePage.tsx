import { useParams } from 'react-router'

import { useStretchRoutine } from '@sportbot/api/entities/stretch-routine'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { KeyLink } from '@/shared/ui/kit/KeyButton'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Screen, StickyFooter } from '@/shared/ui/kit/Screen'
import { ScreenTitle } from '@/shared/ui/kit/ScreenTitle'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'
import { StatTiles } from '@/shared/ui/kit/StatTiles'

import { RoutineStretches } from './components/RoutineStretches'

// Карточка комплекса: состав и старт занятия
const StretchRoutinePage = () => {
  const routineId = Number(useParams().routineId)
  const routine = useStretchRoutine(routineId)
  return (
    <QueryScreen query={routine}>
      {data => (
        <Screen
          header={
            <SoftTopBar
              backTo={ROUTES.STRETCH_ROUTINES}
              sticky
            />
          }
          footer={
            <StickyFooter>
              <KeyLink flat to={buildPath(ROUTES.STRETCH_ROUTINE_RUN, { routineId })}>Начать</KeyLink>
            </StickyFooter>
          }
          className='gap-5 pt-2'
        >
          <ScreenTitle
            title={data.name}
            description={data.description}
          />
          <StatTiles
            className='px-gutter'
            items={[
              { label: 'минут', value: `~${data.minutes}` },
              { label: 'растяжек', value: data.stretches.length },
            ]}
          />
          <RoutineStretches stretches={data.stretches} />
        </Screen>
      )}
    </QueryScreen>
  )
}

export default StretchRoutinePage
