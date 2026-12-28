import { View } from 'react-native';
import { ArrowRight } from 'lucide-react-native';

import type { AdminComplaint } from '@sportbot/api/entities/admin';

import { toAssetUrl } from '@/shared/api';
import { Icon } from '@/shared/ui/kit/Icon';
import { MediaTile } from '@/shared/ui/kit/MediaTile';
import { Text } from '@/shared/ui/kit/Typography';

type ProposalDiffProps = {
  changes: AdminComplaint['changes'];
  alt: string;
};

// Правка пользователя построчно: «было → стало». Картинки — миниатюрами рядом
export const ProposalDiff = ({ changes, alt }: ProposalDiffProps) => (
  <View className="gap-3">
    {changes.map((c) => (
      <View key={c.field} className="gap-1">
        <Text size="xs" className="text-sb-ink/55">
          {c.title}
        </Text>
        {c.field === 'imagePath' ? (
          <View className="flex-row items-center gap-2">
            <View className="flex-1">
              <MediaTile src={toAssetUrl(c.before) ?? null} alt={alt} size="cover" ratio="square" />
            </View>
            <Icon as={ArrowRight} className="size-4 text-sb-ink/55" />
            <View className="flex-1">
              <MediaTile src={toAssetUrl(c.after) ?? null} alt={alt} size="cover" ratio="square" />
            </View>
          </View>
        ) : (
          // Шаги и ошибки приходят нумерованными строками — переносы RN сохраняет сам
          <View className="gap-0.5">
            <Text size="sm" className="text-sb-ink/55 line-through">
              {c.before ?? '—'}
            </Text>
            <Text size="sm" className="text-sb-ink">
              {c.after ?? '—'}
            </Text>
          </View>
        )}
      </View>
    ))}
  </View>
);
