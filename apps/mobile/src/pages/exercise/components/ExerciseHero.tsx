import { View } from 'react-native';

import { type CatalogExercise, EQUIPMENT_LABEL } from '@sportbot/api/entities/catalog';

import { toAssetUrl } from '@/shared/api';
import { ScreenTitle } from '@/shared/ui/kit/ScreenTitle';
import { Tag } from '@/shared/ui/kit/Tag';
import { CatalogMedia } from '@/widgets/catalog/CatalogMedia';
import { ImageCredit } from '@/widgets/catalog/ImageCredit';
import { PublishEntry } from '@/widgets/catalog/PublishEntry';
import { VideoLink } from '@/widgets/catalog/VideoLink';

// Верх карточки: поза старт/финиш с подписью автора фото, название, инвентарь, видео и статус публикации
export const ExerciseHero = ({ exercise: e }: { exercise: CatalogExercise }) => (
  <View className="gap-4">
    <View className="px-gutter gap-2">
      <CatalogMedia start={toAssetUrl(e.imageUrl) ?? null} end={toAssetUrl(e.imageEndUrl) ?? null} alt={e.name} />
      <ImageCredit credit={e.imageCredit} />
    </View>
    <ScreenTitle title={e.name} />
    <View className="px-inset items-start gap-3">
      {e.equipment || e.draft ? (
        <View className="flex-row flex-wrap gap-1.5">
          {e.equipment ? <Tag>{EQUIPMENT_LABEL[e.equipment]}</Tag> : null}
          {e.draft ? <Tag>не проверено</Tag> : null}
        </View>
      ) : null}
      <VideoLink name={e.name} videoUrl={e.videoUrl} />
    </View>
    {e.mine ? (
      <View className="px-gutter">
        <PublishEntry kind="exercise" entry={e} />
      </View>
    ) : null}
  </View>
);
