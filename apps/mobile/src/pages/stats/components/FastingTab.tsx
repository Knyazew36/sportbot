import { routeHref, ROUTES } from '@/shared/config/routes';
import { useFasting } from '@/shared/local/entities/fasting';
import { CaptionLink } from '@/shared/ui/kit/CaptionLink';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { FastingStatsSection } from '@/widgets/fasting/FastingStatsSection';

// Вкладка статистики: те же итоги, что на экране голодания; таймер и история — там
export const FastingTab = () => {
  const fasting = useFasting();

  return (
    <SoftQueryState query={fasting}>
      {(data) => (
        <>
          <FastingStatsSection data={data} />
          <CaptionLink to={routeHref(ROUTES.FASTING)}>Таймер и история</CaptionLink>
        </>
      )}
    </SoftQueryState>
  );
};
