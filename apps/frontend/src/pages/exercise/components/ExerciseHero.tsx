import { type CatalogExercise, EQUIPMENT_LABEL } from '@sportbot/api/entities/catalog'
import { toAssetUrl } from '@/shared/api'
import { ScreenTitle } from '@/shared/ui/kit/ScreenTitle'
import { Tag } from '@/shared/ui/kit/Tag'
import { CatalogMedia } from '@/widgets/catalog/CatalogMedia'
import { ImageCredit } from '@/widgets/catalog/ImageCredit'
import { PublishEntry } from '@/widgets/catalog/PublishEntry'
import { VideoLink } from '@/widgets/catalog/VideoLink'

// Верх карточки: поза старт/финиш с подписью автора фото, название, инвентарь, видео и статус публикации
export const ExerciseHero = ({ exercise: e }: { exercise: CatalogExercise }) => (
  <div className='flex flex-col gap-4'>
    <div className='px-gutter flex flex-col gap-2'>
      <CatalogMedia
        start={toAssetUrl(e.imageUrl) ?? null}
        end={toAssetUrl(e.imageEndUrl) ?? null}
        alt={e.name}
      />
      <ImageCredit credit={e.imageCredit} />
    </div>
    <ScreenTitle
      title={e.name}
      className='hyphens-auto'
    />
    <div className='px-inset flex flex-col items-start gap-3'>
      {(e.equipment || e.draft) && (
        <div className='flex flex-wrap gap-1.5'>
          {e.equipment && <Tag>{EQUIPMENT_LABEL[e.equipment]}</Tag>}
          {e.draft && <Tag>не проверено</Tag>}
        </div>
      )}
      <VideoLink
        name={e.name}
        videoUrl={e.videoUrl}
      />
    </div>
    <div className='px-gutter'>
      <PublishEntry
        kind='exercise'
        entry={e}
      />
    </div>
  </div>
)
