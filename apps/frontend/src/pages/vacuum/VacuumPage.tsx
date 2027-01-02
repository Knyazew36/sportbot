import { useVacuumSessions } from '@sportbot/api/entities/vacuum'
import { ROUTES } from '@/shared/config/paths'
import { useBack } from '@/shared/lib/hooks/use-back'
import { KeyLink } from '@/shared/ui/kit/KeyButton'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Screen, StickyFooter } from '@/shared/ui/kit/Screen'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'
import { vacuumRunPath } from '@/widgets/vacuum/run-path'

import { ContraNote } from './components/ContraNote'
import { LevelHero } from './components/LevelHero'
import { LevelPicker } from './components/LevelPicker'
import { PosePicker } from './components/PosePicker'
import { Technique } from './components/Technique'
import { useVacuumFlow } from './model/use-vacuum-flow'

// Вакуум живота: поза, предложенный в ней уровень, противопоказания и техника — всё видно до кнопки «Начать»
const VacuumPage = () => {
  const sessions = useVacuumSessions()
  // Сюда приходят из «Программ» и с «Сегодня»: «Назад» возвращает туда, откуда пришли
  const back = useBack(ROUTES.PROGRAMS)
  const { pose, level, suggested, pickPose, pickLevel } = useVacuumFlow(sessions.data ?? [])

  return (
    <Screen
      header={
        <SoftTopBar
          sticky
          onBack={back}
          title='Вакуум живота'
        />
      }
      footer={
        sessions.data && (
          <StickyFooter className='block'>
            <KeyLink
              tone='blue'
              to={vacuumRunPath(level.level, pose)}
            >
              Начать
            </KeyLink>
          </StickyFooter>
        )
      }
      className='gap-5 pt-2'
    >
      <QueryScreen query={sessions}>
        {history => (
          <>
            <LevelHero
              level={level}
              pose={pose}
              suggested={suggested}
              history={history}
            />
            <PosePicker
              value={pose}
              onChange={pickPose}
            />
            <LevelPicker
              value={level.level}
              onChange={pickLevel}
            />
            <ContraNote />
            <Technique />
          </>
        )}
      </QueryScreen>
    </Screen>
  )
}

export default VacuumPage
