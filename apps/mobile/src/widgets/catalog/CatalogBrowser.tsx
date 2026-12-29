import { Fragment, type ReactNode } from 'react';
import { View } from 'react-native';

import { type CatalogKind, type CatalogListItem } from '@sportbot/api/entities/catalog';
import { useCatalogExercises, useCatalogStretches, useMuscles } from '@/shared/local/entities/catalog';
import { toAssetUrl } from '@/shared/api';
import { useDebouncedValue } from '@/shared/lib/hooks/use-debounced-value';
import { Rise } from '@/shared/ui/kit/Reveal';
import { RowGroup } from '@/shared/ui/kit/RowGroup';
import type { ScreenList } from '@/shared/ui/kit/screen-list';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { Text } from '@/shared/ui/kit/Typography';

import { catalogMeta } from './catalog-labels';
import { type CatalogFilterState, EMPTY_CATALOG_FILTER } from './catalog-filter';
import { CatalogFilterBar } from './CatalogFilterBar';
import { CatalogRow } from './CatalogRow';
import { CatalogSkeleton } from './CatalogSkeleton';
import { SoftLoadMore } from './SoftLoadMore';

type CatalogBrowserProps = {
  kind: CatalogKind;
  filter: CatalogFilterState;
  onFilterChange: (patch: Partial<CatalogFilterState>) => void;
  /** Строка выдачи. По умолчанию — переход по onOpen */
  renderItem?: (item: CatalogListItem) => ReactNode;
  /** Тап по строке по умолчанию: карточка упражнения или растяжки */
  onOpen?: (id: number) => void;
  /** Под «Сбросить фильтры», если ничего не нашлось: «добавить своё» */
  emptyAction?: ReactNode;
  /** Фокус в поиске: экран прячет липкий низ, пока открыта клавиатура */
  onSearchFocusChange?: (focused: boolean) => void;
};

// Справочник как блок — порт widgets/catalog/CatalogBrowser.tsx: поиск и фильтры мышц и инвентаря со шторками,
// выдача страницами. Один и тот же в справочнике и в подборе упражнений — отличается только строкой.
// header кладётся в children экрана, list — в Screen.list: в дереве живут только видимые строки
export const useCatalogBrowser = ({
  kind,
  filter,
  onFilterChange,
  renderItem,
  onOpen,
  emptyAction,
  onSearchFocusChange,
}: CatalogBrowserProps) => {
  const muscles = useMuscles();
  const search = useDebouncedValue(filter.query.trim()) || undefined;
  const muscleIds = muscles.data?.filter((m) => filter.muscleCodes.includes(m.code)).map((m) => m.id);
  const filterMuscle = muscleIds?.length ? muscleIds.join(',') : undefined;
  // Запрашиваем только нужный вид: растяжки на экране упражнений не грузим
  const exercises = useCatalogExercises(
    {
      search,
      filter_muscle: filterMuscle,
      filter_equipment: filter.equipment === 'ALL' ? undefined : filter.equipment,
    },
    kind === 'exercise',
  );
  const stretches = useCatalogStretches({ search, filter_muscle: filterMuscle }, kind === 'stretch');
  const query = kind === 'exercise' ? exercises : stretches;

  const renderRow =
    renderItem ??
    ((item: CatalogListItem) => (
      <CatalogRow
        name={item.name}
        imageUrl={toAssetUrl(item.imageUrl) ?? null}
        meta={catalogMeta(item)}
        draft={item.draft}
        onPress={onOpen && (() => onOpen(item.id))}
      />
    ));

  const header = (
    <>
      <Rise className="px-gutter">
        <CatalogFilterBar
          query={filter.query}
          onQueryChange={(query) => onFilterChange({ query })}
          muscles={muscles.data ?? []}
          muscleCodes={filter.muscleCodes}
          onMuscleCodesChange={(muscleCodes) => onFilterChange({ muscleCodes })}
          equipment={kind === 'exercise' ? filter.equipment : undefined}
          onEquipmentChange={(equipment) => onFilterChange({ equipment })}
          onReset={() => onFilterChange({ muscleCodes: [], equipment: 'ALL' })}
          placeholder={kind === 'exercise' ? 'Название упражнения' : 'Название растяжки'}
          onSearchFocus={() => onSearchFocusChange?.(true)}
          onSearchBlur={() => onSearchFocusChange?.(false)}
        />
      </Rise>
      <Rise className="px-gutter" index={1}>
        <SoftQueryState
          query={query}
          className=""
          loading={<CatalogSkeleton />}
          isEmpty={(data) => !data.pages[0]?.items?.length}
          empty={{
            title: 'Ничего не нашлось',
            description: 'Попробуй другое название или сними фильтры. Нет нужного — добавь своё.',
            action: (
              <>
                <SoftButton onPress={() => onFilterChange(EMPTY_CATALOG_FILTER)}>Сбросить фильтры</SoftButton>
                {emptyAction}
              </>
            ),
          }}
        >
          {(data) => (
            <Text size="sm" className="px-2 text-sb-ink/55 tabular-nums">
              Найдено: {data.pages[0]?.meta?.total ?? 0}
            </Text>
          )}
        </SoftQueryState>
      </Rise>
    </>
  );

  const list: ScreenList<CatalogListItem> = {
    data: query.isError ? [] : (query.data?.pages.flatMap((page) => page.items ?? []) ?? []),
    keyExtractor: (item) => String(item.id),
    renderRow,
    footer: <SoftLoadMore query={query} />,
  };

  return { header, list };
};

// Блоком внутри чужой прокрутки (замена упражнения): строки все сразу
export const CatalogBrowser = (props: CatalogBrowserProps) => {
  const { header, list } = useCatalogBrowser(props);

  return (
    <>
      {header}
      {list.data.length ? (
        <View className="px-gutter gap-3">
          <RowGroup>
            {list.data.map((item) => (
              <Fragment key={item.id}>{list.renderRow(item)}</Fragment>
            ))}
          </RowGroup>
          {list.footer}
        </View>
      ) : null}
    </>
  );
};
