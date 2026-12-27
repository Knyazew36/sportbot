import { View } from 'react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';

import { addedText, catalogSourceOf, type Program } from '@sportbot/api/entities/program';

import { toAssetUrl } from '@/shared/api';
import { WORKOUT_FORMS } from '@/shared/lib/plural-forms';
import { PersonAvatar } from '@/shared/ui/kit/PersonAvatar';
import { Tag } from '@/shared/ui/kit/Tag';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';

import { catalogItemPath } from './catalog-item-path';

// Плитка горизонтальной ленты: «От сообщества», подборка на экране программ. Автор — сверху: в ленте сообщества
// важно, кто собрал. Только открыть — брать решают на экране программы, посмотрев состав
export const TemplateTile = ({ template: t }: { template: Program }) => (
  <View className="w-60 shrink-0">
    <Tile to={catalogItemPath(t.id, catalogSourceOf(t))} className="grow gap-2.5">
      {t.author && (
        <View className="flex-row items-center gap-2">
          <PersonAvatar name={t.author.name} src={toAssetUrl(t.author.avatarUrl)} size="sm" />
          <Text size="sm" numberOfLines={1} className="min-w-0 flex-1 text-sb-ink/55">
            {t.author.name}
          </Text>
        </View>
      )}
      <Title size="md" numberOfLines={2}>
        {t.name}
      </Title>
      {t.description ? (
        <Text size="sm" numberOfLines={3} className="text-sb-ink/70">
          {t.description}
        </Text>
      ) : null}
      <View className="mt-auto flex-row flex-wrap gap-1.5">
        {t.tags.slice(0, 3).map((tg) => (
          <Tag key={tg.id}>{tg.name}</Tag>
        ))}
      </View>
      <Text size="2xs" className="text-sb-ink/55">
        {pluralize(t.complexes.length, WORKOUT_FORMS)}
        {t.addedCount > 0 && `, ${addedText(t.addedCount)}`}
      </Text>
    </Tile>
  </View>
);
