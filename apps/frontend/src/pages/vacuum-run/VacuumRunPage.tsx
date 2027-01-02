import { Navigate, useSearchParams } from 'react-router'

import { useVacuumSessions, VACUUM_MAX_LEVEL, VACUUM_POSES, vacuumLevel } from '@sportbot/api/entities/vacuum'
import { ROUTES } from '@/shared/config/paths'

import { VacuumRun } from './components/VacuumRun'

// Занятие вакуумом. Уровень и поза приходят из адреса; история нужна только итогу, поэтому занятие её не ждёт и без
// QueryScreen: неудачное фоновое обновление не должно сбросить идущий таймер
const VacuumRunPage = () => {
  const [params] = useSearchParams()
  const history = useVacuumSessions().data
  const level = Number(params.get('level'))
  const pose = VACUUM_POSES.find(value => value === params.get('pose'))

  if (!pose || !Number.isInteger(level) || level < 1 || level > VACUUM_MAX_LEVEL)
    return (
      <Navigate
        to={ROUTES.VACUUM}
        replace
      />
    )

  return (
    <VacuumRun
      level={vacuumLevel(level)}
      pose={pose}
      history={history}
    />
  )
}

export default VacuumRunPage
