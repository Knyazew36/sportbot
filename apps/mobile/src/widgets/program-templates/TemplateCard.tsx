import { View } from 'react-native';
import { router } from 'expo-router';
import { ArrowRight, Plus } from 'lucide-react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';

import { addedText, catalogSourceOf, type Program, useTakeTemplate } from '@sportbot/api/entities/program';

import { toAssetUrl } from '@/shared/api';
import { routeHref, ROUTES } from '@/shared/config/routes';
import { EXERCISE_FORMS, WORKOUT_FORMS } from '@/shared/lib/plural-forms';
import { PersonAvatar } from '@/shared/ui/kit/PersonAvatar';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { Tag } from '@/shared/ui/kit/Tag';
import { Text } from '@/shared/ui/kit/Typography';

import { catalogItemPath } from './catalog-item-path';

/** Тегов на карточке: остальные видно на экране программы */
const CARD_TAGS = 3;

// Программа каталога: название, автор, теги и «Взять». Тап по карточке открывает программу. Уже взятую —
// открывает свою копию: второй раз берут с экрана программы, а не случайным нажатием здесь.
// Свою программу не берут — её открывают
export const TemplateCard = ({ template: t }: { template: Program }) => {
  const take = useTakeTemplate();
  const exercises = t.complexes.reduce((sum, c) => sum + c.exercises.length, 0);
  const openId = t.mine ? t.id : t.takenProgramId;
  const counts = [
    pluralize(t.complexes.length, WORKOUT_FORMS),
    pluralize(exercises, EXERCISE_FORMS),
    t.addedCount > 0 ? addedText(t.addedCount) : null,
    // Взятую не подписываем: и так видно по кнопке «Открыть»
    t.mine ? 'твоя' : null,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <RowGroup>
      <Row
        title={t.name}
        to={catalogItemPath(t.id, catalogSourceOf(t))}
        chevron={false}
        meta={
          <View className="gap-2 pt-1">
            {t.author && (
              <View className="flex-row items-center gap-2">
                <PersonAvatar name={t.author.name} src={toAssetUrl(t.author.avatarUrl)} size="xs" />
                <Text size="sm" numberOfLines={1} className="min-w-0 shrink">
                  {t.author.name}
                </Text>
              </View>
            )}
            {t.description ? (
              <Text size="sm" numberOfLines={5} className="text-sb-ink/70">
                {t.description}
              </Text>
            ) : null}
            {t.tags.length > 0 && (
              <View className="flex-row flex-wrap gap-1.5">
                {t.tags.slice(0, CARD_TAGS).map((tg) => (
                  <Tag key={tg.id}>{tg.name}</Tag>
                ))}
              </View>
            )}
          </View>
        }
      >
        <View className="flex-row items-end justify-between gap-3 self-stretch">
          <Text size="xs" className="min-w-0 shrink text-sb-ink/55">
            {counts}
          </Text>
          {openId != null ? (
            <SoftButton
              size="sm"
              iconRight={ArrowRight}
              className="shrink-0"
              to={routeHref(ROUTES.PROGRAM, { programId: openId })}
            >
              Открыть
            </SoftButton>
          ) : (
            <SoftButton
              variant="primary"
              size="sm"
              icon={Plus}
              className="shrink-0"
              loading={take.isPending}
              onPress={() =>
                take.mutate(t.id, {
                  onSuccess: (copy) => router.push(routeHref(ROUTES.PROGRAM, { programId: copy.id })),
                })
              }
            >
              Взять
            </SoftButton>
          )}
        </View>
      </Row>
    </RowGroup>
  );
};
