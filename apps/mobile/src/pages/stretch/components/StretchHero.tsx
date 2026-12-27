import { View } from 'react-native';
import { Ban } from 'lucide-react-native';

import { type CatalogStretch, muscleNames } from '@sportbot/api/entities/catalog';
import { useDeleteStretchExclusion, useIsStretchExcluded } from '@/shared/local/entities/profile';
import { toAssetUrl } from '@/shared/api';
import { Banner } from '@/shared/ui/kit/Banner';
import { ScreenTitle } from '@/shared/ui/kit/ScreenTitle';
import { Tag } from '@/shared/ui/kit/Tag';
import { CatalogMedia } from '@/widgets/catalog/CatalogMedia';
import { ImageCredit } from '@/widgets/catalog/ImageCredit';
import { PublishEntry } from '@/widgets/catalog/PublishEntry';
import { VideoLink } from '@/widgets/catalog/VideoLink';

// Верх карточки: поза, название, что тянет, исключена ли из заминки, видео и статус публикации
export const StretchHero = ({ stretch: st }: { stretch: CatalogStretch }) => {
  const excluded = useIsStretchExcluded(st.id);
  const restore = useDeleteStretchExclusion();

  return (
    <View className="gap-4">
      <View className="px-gutter gap-2">
        <CatalogMedia start={toAssetUrl(st.imageUrl) ?? null} end={toAssetUrl(st.imageEndUrl) ?? null} alt={st.name} />
        <ImageCredit credit={st.imageCredit} />
      </View>
      <ScreenTitle title={st.name} lead={muscleNames(st.muscles)} description={st.feel ? `Тянет: ${st.feel}` : undefined} />
      <View className="px-inset items-start gap-3">
        {st.draft ? <Tag>не проверено</Tag> : null}
        <VideoLink name={st.name} videoUrl={st.videoUrl} />
      </View>
      {excluded ? (
        <View className="px-gutter">
          <Banner
            icon={Ban}
            action={{ label: 'Вернуть', disabled: restore.isPending, onPress: () => restore.mutate(st.id) }}
          >
            Не предлагается в заминке
          </Banner>
        </View>
      ) : null}
      {st.mine ? (
        <View className="px-gutter">
          <PublishEntry kind="stretch" entry={st} />
        </View>
      ) : null}
    </View>
  );
};
