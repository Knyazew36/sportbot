import { pluralize } from '@front-cmdt/utils/pluralize'

import { useStretchRoutines } from '@sportbot/api/entities/stretch-routine'
import { toAssetUrl } from '@/shared/api'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { RowGroup } from '@/shared/ui/kit/RowGroup'
import { Screen } from '@/shared/ui/kit/Screen'
import { ScreenTitle } from '@/shared/ui/kit/ScreenTitle'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'
import { CatalogRow } from '@/widgets/catalog/CatalogRow'

// Готовые комплексы: отдельное занятие растяжкой, без тренировки
const StretchRoutinesPage = () => {
  const routines = useStretchRoutines()
  return (
    <QueryScreen query={routines}>
      {data => (
        <Screen
          header={
            <SoftTopBar
              backTo={`${ROUTES.LIBRARY}?tab=stretches`}
              sticky
            />
          }
          className='gap-4 pt-2'
        >
          <ScreenTitle title='Комплексы растяжек' />
          <div className='px-gutter'>
            <RowGroup>
              {data.map(routine => (
                <CatalogRow
                  key={routine.id}
                  name={routine.name}
                  imageUrl={toAssetUrl(routine.stretches[0]?.imageUrl) ?? null}
                  meta={`~${routine.minutes} мин, ${pluralize(routine.stretches.length, ['растяжка', 'растяжки', 'растяжек'])}`}
                  to={buildPath(ROUTES.STRETCH_ROUTINE, { routineId: routine.id })}
                />
              ))}
            </RowGroup>
          </div>
        </Screen>
      )}
    </QueryScreen>
  )
}

export default StretchRoutinesPage
