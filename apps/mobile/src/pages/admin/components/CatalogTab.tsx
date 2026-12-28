import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Plus } from 'lucide-react-native';

import { type AdminCatalogKind, useAdminCatalog } from '@sportbot/api/entities/admin';

import { toAssetUrl } from '@/shared/api';
import { routeHref, ROUTES } from '@/shared/config/routes';
import { useDebouncedValue } from '@/shared/lib/hooks/use-debounced-value';
import { RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftSearchField } from '@/shared/ui/kit/SoftSearchField';
import { SoftTabs } from '@/shared/ui/kit/SoftTabs';
import { Tag } from '@/shared/ui/kit/Tag';
import { Text } from '@/shared/ui/kit/Typography';
import { CatalogRow } from '@/widgets/catalog/CatalogRow';
import { ExerciseCreateSheet } from '@/widgets/catalog/ExerciseCreateSheet';
import { SoftLoadMore } from '@/widgets/catalog/SoftLoadMore';
import { StretchCreateSheet } from '@/widgets/catalog/StretchCreateSheet';

import { type Gap, GAPS, KINDS } from '../lib/catalog-filters';

export const CatalogTab = () => {
  const [kind, setKind] = useState<AdminCatalogKind>('exercise');
  const [gap, setGap] = useState<Gap>('all');
  const [query, setQuery] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const search = useDebouncedValue(query.trim());
  const catalog = useAdminCatalog(kind, {
    search: search || undefined,
    filter_noImage: gap === 'no-image' || undefined,
    filter_noMuscles: gap === 'no-muscles' || undefined,
    filter_userMade: gap === 'user-published' || undefined,
    filter_status: gap === 'user-published' ? 'CATALOG' : gap === 'private' ? 'DRAFT' : undefined,
  });

  return (
    <View className="px-gutter gap-3">
      <SoftTabs ariaLabel="Вид записей" options={KINDS} value={kind} onValueChange={setKind} stretch />
      <SoftSearchField value={query} onValueChange={setQuery} placeholder="Название записи" />
      <SoftTabs ariaLabel="Чего не хватает" options={GAPS} value={gap} onValueChange={setGap} size="sm" />
      <View className="flex-row items-center justify-between gap-3">
        <Text size="xs" className="px-2 text-sb-ink/55">
          {`Найдено: ${catalog.data?.pages[0]?.meta?.total ?? '—'}`}
        </Text>
        <SoftButton variant="primary" size="sm" icon={Plus} onPress={() => setCreateOpen(true)}>
          Создать
        </SoftButton>
      </View>
      <SoftQueryState
        query={catalog}
        className=""
        isEmpty={(data) => !data.pages[0]?.items?.length}
        empty={{
          title: 'Таких записей нет',
          description: gap === 'all' ? 'Попробуй другое название.' : 'Все записи заполнены — хороший знак.',
        }}
      >
        {(data) => (
          <RowGroup>
            {data.pages
              .flatMap((page) => page.items ?? [])
              .map((x) => (
                <CatalogRow
                  key={x.id}
                  name={x.name}
                  imageUrl={toAssetUrl(x.imageUrl) ?? null}
                  meta={[x.muscleCount ? `мышц: ${x.muscleCount}` : 'мышцы не указаны', x.code]
                    .filter(Boolean)
                    .join(', ')}
                  draft={x.status === 'DRAFT'}
                  onPress={() => router.push(routeHref(ROUTES.ADMIN_CATALOG_ITEM, { kind, itemId: x.id }))}
                >
                  {!x.imageUrl ? <Tag tone="danger">без картинки</Tag> : null}
                </CatalogRow>
              ))}
          </RowGroup>
        )}
      </SoftQueryState>
      <SoftLoadMore query={catalog} />
      {/* Те же шторки, что в справочнике, но из админки запись сразу попадает в справочник */}
      <ExerciseCreateSheet open={createOpen && kind === 'exercise'} onOpenChange={setCreateOpen} direct />
      <StretchCreateSheet open={createOpen && kind === 'stretch'} onOpenChange={setCreateOpen} direct />
    </View>
  );
};
