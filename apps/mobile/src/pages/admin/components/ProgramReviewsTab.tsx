import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';

import { type ProgramReviewFilter, useProgramReviews } from '@sportbot/api/entities/admin';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { formatDate } from '@/shared/lib/format';
import { Icon } from '@/shared/ui/kit/Icon';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftTabs } from '@/shared/ui/kit/SoftTabs';
import { Tag } from '@/shared/ui/kit/Tag';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';
import { SoftLoadMore } from '@/widgets/catalog/SoftLoadMore';

const FILTERS: { value: ProgramReviewFilter; label: string }[] = [
  { value: 'queue', label: 'На проверке' },
  { value: 'published', label: 'В каталоге' },
];

const EMPTY: Record<ProgramReviewFilter, { title: string; description: string }> = {
  queue: { title: 'Проверять нечего', description: 'Все программы разобраны.' },
  published: { title: 'Каталог пуст', description: 'Пользователи ещё ничего не опубликовали.' },
};

// Программы пользователей: очередь на проверку или уже опубликованные — их можно снять или удалить
export const ProgramReviewsTab = () => {
  const { status } = useLocalSearchParams<{ status?: string }>();
  const filter = FILTERS.find((f) => f.value === status)?.value ?? 'queue';
  const reviews = useProgramReviews(filter);
  const published = filter === 'published';

  return (
    <View className="px-gutter gap-2">
      <SoftTabs
        ariaLabel="Какие программы"
        options={FILTERS}
        value={filter}
        onValueChange={(next) => router.setParams({ status: next })}
        stretch
      />
      <SoftQueryState
        key={filter}
        query={reviews}
        className=""
        isEmpty={(data) => !data.pages[0]?.items?.length}
        empty={EMPTY[filter]}
      >
        {(data) =>
          data.pages
            .flatMap((page) => page.items ?? [])
            .map((r) => {
              const date = published ? r.publishedAt : r.reviewRequestedAt;
              return (
                <Tile
                  key={r.id}
                  to={routeHref(ROUTES.ADMIN_PROGRAM_REVIEW, { programId: r.id })}
                  className="flex-row items-center gap-3"
                >
                  <View className="min-w-0 flex-1 gap-2">
                    <Title size="md" className="text-sb-ink">
                      {r.name}
                    </Title>
                    <Text size="xs" className="text-sb-ink/55">
                      {[
                        r.author ?? 'удалённый пользователь',
                        date && `, ${formatDate(date, 'd MMM')}`,
                        r.pendingTagCount > 0 &&
                          `. ${pluralize(r.pendingTagCount, ['свой тег', 'своих тега', 'своих тегов'])} ждут решения`,
                      ]
                        .filter(Boolean)
                        .join('')}
                    </Text>
                    {r.textPending || r.pendingTagCount > 0 ? (
                      <View className="flex-row flex-wrap gap-1.5">
                        {r.textPending ? (
                          <Tag tone="accent">{r.publication === 'PUBLISHED' ? 'правка текста' : 'новая'}</Tag>
                        ) : null}
                        {r.pendingTagCount > 0 ? <Tag>свои теги</Tag> : null}
                      </View>
                    ) : null}
                  </View>
                  <Icon as={ChevronRight} className="size-5 shrink-0 text-sb-ink/35" />
                </Tile>
              );
            })
        }
      </SoftQueryState>
      <SoftLoadMore query={reviews} />
    </View>
  );
};
