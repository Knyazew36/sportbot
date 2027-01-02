import { WindIcon } from 'lucide-react'

import { suggestedLevel, useVacuumSessions, vacuumLevel } from '@sportbot/api/entities/vacuum'
import { ROUTES } from '@/shared/config/paths'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftSection } from '@/shared/ui/kit/SoftSection'

import { levelSummary } from './labels'

// Вход в вакуум живота внизу «Программ»: предложенный уровень виден строкой
export const VacuumEntry = ({ title }: { title?: string }) => {
  const level = vacuumLevel(suggestedLevel(useVacuumSessions().data ?? []))

  return (
    <SoftSection title={title}>
      <RowGroup>
        <Row
          icon={WindIcon}
          title={`Уровень ${level.level}`}
          meta={levelSummary(level)}
          to={ROUTES.VACUUM}
        />
      </RowGroup>
    </SoftSection>
  )
}
