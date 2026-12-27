import type { ProgressUnit } from '@sportbot/api/entities/stats'
import type { WeightMode } from '@sportbot/api/lib/weight-mode'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { ExerciseSessions } from '@/widgets/exercise-history/ExerciseSessions'

type SessionsSectionProps = { exerciseId: number; unit: ProgressUnit; weightMode: WeightMode; userId?: number }

// История тренировок с упражнением на экране статистики
export const SessionsSection = ({ exerciseId, unit, weightMode, userId }: SessionsSectionProps) => (
  <SoftSection
    title='История'
    aside='по тренировкам'
  >
    <ExerciseSessions
      exerciseId={exerciseId}
      unit={unit}
      weightMode={weightMode}
      userId={userId}
    />
  </SoftSection>
)
