import { VACUUM_POSES, type VacuumPose } from '@sportbot/api/entities/vacuum'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'
import { poseOptions } from '@/widgets/vacuum/labels'

export const PosePicker = ({ value, onChange }: { value: VacuumPose; onChange: (pose: VacuumPose) => void }) => (
  <SoftSection
    title='Поза'
    note='В каждой позе свой уровень и прогресс'
  >
    <SoftTabs
      ariaLabel='Поза'
      options={poseOptions(VACUUM_POSES)}
      value={value}
      onValueChange={onChange}
      stretch
    />
  </SoftSection>
)
