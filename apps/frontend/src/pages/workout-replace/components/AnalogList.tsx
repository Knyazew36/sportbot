import { RepeatIcon } from 'lucide-react'

import type { WorkoutAnalog } from '@sportbot/api/entities/workout'
import { toAssetUrl } from '@/shared/api'
import { RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { CatalogRow } from '@/widgets/catalog/CatalogRow'

type AnalogListProps = {
  list: WorkoutAnalog[]
  onPreview: (analog: WorkoutAnalog) => void
  onChoose: (analog: WorkoutAnalog) => void
}

// Тап по строке — посмотреть упражнение; кнопка справа — сразу к выбору замены
export const AnalogList = ({ list, onPreview, onChoose }: AnalogListProps) => (
  <RowGroup>
    {list.map(analog => (
      <CatalogRow
        key={analog.id}
        name={analog.name}
        imageUrl={toAssetUrl(analog.imageUrl) ?? null}
        meta={analog.muscles}
        draft={analog.draft}
        onClick={() => onPreview(analog)}
        trail={
          <SoftButton
            variant='tonal'
            size='icon'
            className='size-12'
            onClick={() => onChoose(analog)}
            aria-label={`Заменить на «${analog.name}»`}
          >
            <RepeatIcon aria-hidden />
          </SoftButton>
        }
      />
    ))}
  </RowGroup>
)
