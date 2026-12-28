import type { Fasting } from '@sportbot/api/entities/fasting'
import { FastingStatsSection } from '@/widgets/fasting/FastingStatsSection'

import { useFastingFlow } from '../model/use-fasting-flow'
import { FastEditSheet } from './FastEditSheet'
import { FastHistory } from './FastHistory'
import { FastingIntro } from './FastingIntro'
import { FastingSettingsSection } from './FastingSettingsSection'
import { FastingWeek } from './FastingWeek'
import { MomentSheet } from './MomentSheet'
import { TimerCard } from './TimerCard'

// Раскладка экрана голодания: включено — таймер, неделя, итоги; выключено — приглашение настроить.
// История видна в обоих случаях: выключение её не стирает
export const FastingBoard = ({ data }: { data: Fasting }) => {
  const flow = useFastingFlow(data)
  const hasHistory = data.fasts.some(f => f.endedAt)

  return (
    <>
      {data.settings.enabled ? (
        <>
          <TimerCard
            settings={data.settings}
            flow={flow}
          />
          <FastingWeek
            data={data}
            now={flow.now}
          />
          <FastingStatsSection data={data} />
        </>
      ) : (
        <FastingIntro />
      )}
      {(data.settings.enabled || hasHistory) && (
        <FastHistory
          fasts={data.fasts}
          onEdit={flow.openEdit}
        />
      )}
      {data.settings.enabled && <FastingSettingsSection settings={data.settings} />}
      <MomentSheet flow={flow} />
      <FastEditSheet flow={flow} />
    </>
  )
}
