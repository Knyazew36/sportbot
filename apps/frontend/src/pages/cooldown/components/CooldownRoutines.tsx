import { pluralize } from '@front-cmdt/utils/pluralize'

import { useStretchRoutines } from '@sportbot/api/entities/stretch-routine'
import { toAssetUrl } from '@/shared/api'
import { RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { CatalogRow } from '@/widgets/catalog/CatalogRow'

import type { CooldownFlow } from '../model/use-cooldown-flow'

// Готовый комплекс вместо подобранного набора. Нет комплексов или не загрузились — блока нет, заминка от него не зависит
export const CooldownRoutines = ({ flow }: { flow: CooldownFlow }) => {
  const { data: routines } = useStretchRoutines()
  if (!routines?.length) return null

  return (
    // Без подписи комплексы сливаются со списком растяжек выше
    <SoftSection title='Или готовый комплекс'>
      <RowGroup>
        {routines.map(routine => (
          <CatalogRow
            key={routine.id}
            name={routine.name}
            imageUrl={toAssetUrl(routine.stretches[0]?.imageUrl) ?? null}
            meta={`~${routine.minutes} мин, ${pluralize(routine.stretches.length, ['растяжка', 'растяжки', 'растяжек'])}`}
            onClick={() => flow.pickRoutine(routine.id)}
          />
        ))}
      </RowGroup>
    </SoftSection>
  )
}
