import { useFasting } from '@sportbot/api/entities/fasting'
import { ROUTES } from '@/shared/config/paths'
import { CaptionLink } from '@/shared/ui/kit/CaptionLink'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { FastingStatsSection } from '@/widgets/fasting/FastingStatsSection'

// Вкладка статистики: те же итоги, что на экране голодания; таймер и история — там
export const FastingTab = () => {
  const fasting = useFasting()

  return (
    <QueryScreen query={fasting}>
      {data => (
        <>
          <FastingStatsSection data={data} />
          <CaptionLink to={ROUTES.FASTING}>Таймер и история</CaptionLink>
        </>
      )}
    </QueryScreen>
  )
}
