import { useState } from 'react'

import { suggestedLevel, useVacuumSessions, vacuumLevel } from '@sportbot/api/entities/vacuum'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { KeyLink } from '@/shared/ui/kit/KeyButton'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Screen, StickyFooter } from '@/shared/ui/kit/Screen'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'

import { ContraNote } from './components/ContraNote'
import { LevelHero } from './components/LevelHero'
import { LevelPicker } from './components/LevelPicker'
import { Technique } from './components/Technique'

// Вакуум живота: предложенный уровень, противопоказания и техника — всё видно до кнопки «Начать»
const VacuumPage = () => {
  const sessions = useVacuumSessions()
  const [picked, setPicked] = useState<number>()
  const suggested = suggestedLevel(sessions.data ?? [])
  const level = vacuumLevel(picked ?? suggested)

  return (
    <Screen
      header={
        <SoftTopBar
          sticky
          backTo={ROUTES.PROGRAMS}
          title='Вакуум живота'
        />
      }
      footer={
        sessions.data && (
          <StickyFooter className='block'>
            <KeyLink
              tone='blue'
              to={`${buildPath(ROUTES.VACUUM_RUN)}?level=${level.level}`}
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
              suggested={level.level === suggested}
              history={history}
            />
            <LevelPicker
              value={level.level}
              onChange={setPicked}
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
