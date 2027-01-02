import { useState } from 'react'

import {
  bestHoldByDay,
  suggestedPose,
  trainedPoses,
  type VacuumPose,
  type VacuumSession,
} from '@sportbot/api/entities/vacuum'
import { formatDate } from '@/shared/lib/format'
import { BarTrend } from '@/shared/ui/kit/BarTrend'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text } from '@/shared/ui/kit/Typography'
import { POSE_LABEL, poseOptions } from '@/widgets/vacuum/labels'

/** Больше столбцов на телефоне не нажать пальцем */
const DAYS = 30

// Удержания в разных позах несравнимы, поэтому график — по одной позе
export const VacuumHoldChart = ({ sessions }: { sessions: VacuumSession[] }) => {
  const [picked, setPicked] = useState<VacuumPose>()
  const poses = trainedPoses(sessions)
  // Выбранную позу могли удалить вместе с последним занятием в ней
  const pose = picked && poses.includes(picked) ? picked : suggestedPose(sessions)
  const days = bestHoldByDay(sessions.filter(session => session.pose === pose)).slice(-DAYS)

  return (
    <SoftSection
      title='Удержание'
      aside={poses.length > 1 ? 'лучшее за день' : `${POSE_LABEL[pose]}, лучшее за день`}
    >
      {poses.length > 1 && (
        <SoftTabs
          ariaLabel='Поза на графике'
          options={poseOptions(poses)}
          value={pose}
          onValueChange={setPicked}
          stretch
          size='sm'
        />
      )}
      <Tile>
        {days.length > 1 ? (
          <BarTrend
            // Выбранный столбец другой позы не переносим
            key={pose}
            label='Самое долгое удержание по дням'
            unit='с'
            hint='нажми на день'
            data={days.map(day => ({
              label: formatDate(day.date, 'd MMM'),
              title: `${formatDate(day.date, 'EEEEEE, d MMM')} · уровень ${day.level}`,
              value: day.seconds,
            }))}
          />
        ) : (
          <Text
            size='sm'
            className='text-sb-ink/55'
          >
            График по дням появится после занятий в этой позе в два разных дня.
          </Text>
        )}
      </Tile>
    </SoftSection>
  )
}
