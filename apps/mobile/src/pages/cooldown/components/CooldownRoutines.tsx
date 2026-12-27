import { pluralize } from '@front-cmdt/utils/pluralize';

import { toAssetUrl } from '@/shared/api';
import { STRETCH_FORMS } from '@/shared/lib/plural-forms';
import { useStretchRoutines } from '@/shared/local/entities/stretch-routine';
import { RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { CatalogRow } from '@/widgets/catalog/CatalogRow';

import type { CooldownFlow } from '../model/use-cooldown-flow';

// Готовый комплекс вместо подобранного набора. Нет комплексов или не загрузились — блока нет, заминка от него не зависит
export const CooldownRoutines = ({ flow }: { flow: CooldownFlow }) => {
  const { data: routines } = useStretchRoutines();
  if (!routines?.length) return null;

  return (
    // Без подписи комплексы сливаются со списком растяжек выше
    <SoftSection title="Или готовый комплекс">
      <RowGroup>
        {routines.map((routine) => (
          <CatalogRow
            key={routine.id}
            name={routine.name}
            imageUrl={toAssetUrl(routine.stretches[0]?.imageUrl) ?? null}
            meta={`~${routine.minutes} мин, ${pluralize(routine.stretches.length, STRETCH_FORMS)}`}
            onPress={() => flow.pickRoutine(routine.id)}
          />
        ))}
      </RowGroup>
    </SoftSection>
  );
};
