import type { Fasting } from '@sportbot/api/entities/fasting'
import { FastingStatsSection } from '@/widgets/fasting/FastingStatsSection'

import { useFastingFlow } from '../model/use-fasting-flow'
import { FastHistory } from './FastHistory'
import { FastingIntro } from './FastingIntro'
import { FastingSettingsSection } from './FastingSettingsSection'
import { FastingWeek } from './FastingWeek'
import { TimerCard } from './TimerCard'

// Раскладка экрана голодания: включено — что сейчас, неделя, итоги; выключено — приглашение настроить.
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
          flow={flow}
        />
      )}
      {data.settings.enabled && <FastingSettingsSection settings={data.settings} />}
    </>
  )
}
