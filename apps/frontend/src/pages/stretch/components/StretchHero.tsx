import type { CatalogStretch } from '@sportbot/api/entities/catalog'
import { useDeleteStretchExclusion, useIsStretchExcluded } from '@sportbot/api/entities/stretch-exclusion'
import { BanIcon } from 'lucide-react'

import { toAssetUrl } from '@/shared/api'
import { Banner } from '@/shared/ui/kit/Banner'
import { ScreenTitle } from '@/shared/ui/kit/ScreenTitle'
import { Tag } from '@/shared/ui/kit/Tag'
import { CatalogMedia } from '@/widgets/catalog/CatalogMedia'
import { ImageCredit } from '@/widgets/catalog/ImageCredit'
import { PublishEntry } from '@/widgets/catalog/PublishEntry'
import { VideoLink } from '@/widgets/catalog/VideoLink'

// Верх карточки: поза, название, что тянет, исключена ли из заминки, видео и статус публикации
export const StretchHero = ({ stretch: st }: { stretch: CatalogStretch }) => {
  const excluded = useIsStretchExcluded(st.id)
  const restore = useDeleteStretchExclusion()

  return (
    <div className='flex flex-col gap-4'>
      <div className='px-gutter flex flex-col gap-2'>
        <CatalogMedia
          start={toAssetUrl(st.imageUrl) ?? null}
          end={toAssetUrl(st.imageEndUrl) ?? null}
          alt={st.name}
        />
        <ImageCredit credit={st.imageCredit} />
      </div>
      <ScreenTitle
        title={st.name}
        lead={st.muscles.map(m => m.name).join(', ')}
        description={st.feel && `Тянет: ${st.feel}`}
        className='hyphens-auto'
      />
      <div className='px-inset flex flex-col items-start gap-3'>
        {st.draft && <Tag>не проверено</Tag>}
        <VideoLink
          name={st.name}
          videoUrl={st.videoUrl}
        />
      </div>
      {excluded && (
        <div className='px-gutter'>
          <Banner
            icon={BanIcon}
            action={{ label: 'Вернуть', disabled: restore.isPending, onClick: () => restore.mutate(st.id) }}
          >
            Не предлагается в заминке
          </Banner>
        </div>
      )}
      <div className='px-gutter'>
        <PublishEntry
          kind='stretch'
          entry={st}
        />
      </div>
    </div>
  )
}
