import { Navigate, useSearchParams } from 'react-router'

import { useVacuumSessions, VACUUM_MAX_LEVEL, vacuumLevel } from '@sportbot/api/entities/vacuum'
import { ROUTES } from '@/shared/config/paths'

import { VacuumRun } from './components/VacuumRun'

// Занятие вакуумом. Уровень приходит из адреса; история нужна только итогу, поэтому занятие её не ждёт и без
// QueryScreen: неудачное фоновое обновление не должно сбросить идущий таймер
const VacuumRunPage = () => {
  const [params] = useSearchParams()
  const history = useVacuumSessions().data
  const level = Number(params.get('level'))

  if (!Number.isInteger(level) || level < 1 || level > VACUUM_MAX_LEVEL)
    return (
      <Navigate
        to={ROUTES.VACUUM}
        replace
      />
    )

  return (
    <VacuumRun
      level={vacuumLevel(level)}
      history={history}
    />
  )
}

export default VacuumRunPage
