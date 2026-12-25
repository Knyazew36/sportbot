import { useState } from 'react';
import { router } from 'expo-router';
import { View } from 'react-native';

import type { CatalogKind } from '@sportbot/api/entities/catalog';
import { DownloadMediaButton } from '@/features/download-catalog-media/DownloadMediaButton';
import { useIsGuest } from '@/shared/api';
import { routeHref, ROUTES } from '@/shared/config/routes';
import { ButtonLink } from '@/shared/ui/kit/ButtonLink';
import { PosterTabs } from '@/shared/ui/kit/PosterTabs';
import { Screen } from '@/shared/ui/kit/Screen';
import { ScreenHeader } from '@/shared/ui/kit/ScreenHeader';
import { CatalogBrowser } from '@/widgets/catalog/CatalogBrowser';
import { type CatalogFilterState, EMPTY_CATALOG_FILTER } from '@/widgets/catalog/catalog-filter';
import { ExerciseCreateSheet } from '@/widgets/catalog/ExerciseCreateSheet';
import { NewEntryLinks } from '@/widgets/catalog/NewEntryLinks';
import { StretchCreateSheet } from '@/widgets/catalog/StretchCreateSheet';

import { MineButton } from './components/MineButton';

type Tab = 'exercises' | 'stretches';

const TABS = [
  { value: 'exercises' as const, label: 'Упражнения' },
  { value: 'stretches' as const, label: 'Растяжки' },
] as const;

// Справочник (frontend-tz, 11): упражнения и растяжки с поиском и фильтрами.
// «Мои» — отдельный экран со своими записями, кнопка перехода — в шапке экрана
const LibraryPage = () => {
  const [tab, setTab] = useState<Tab>('exercises');
  const guest = useIsGuest();
  const [filter, setFilter] = useState<CatalogFilterState>(EMPTY_CATALOG_FILTER);
  // Какую запись создаём: шторки живут здесь, а не в кнопках — кнопки из пустого состояния пропадают с первой записью
  const [creating, setCreating] = useState<CatalogKind | null>(null);

  return (
    <Screen
      header={
        <>
          <ScreenHeader
            title="Справочник"
            action={
              <>
                <DownloadMediaButton />
                {tab === 'stretches' && (
                  <ButtonLink
                    href={routeHref(ROUTES.STRETCH_ROUTINES)}
                    variant="outline"
                    size="sm"
                    contentClassName="min-h-11 px-2.5"
                    accessibilityLabel="Готовые комплексы"
                  >
                    Комплексы
                  </ButtonLink>
                )}
                {!guest && <MineButton onPress={() => router.push(routeHref(ROUTES.LIBRARY_MINE))} />}
              </>
            }
          />
          <View className="px-gutter pt-4">
            <PosterTabs tabs={TABS} value={tab} onValueChange={setTab} />
          </View>
        </>
      }
      className="gap-5 pt-4"
    >
      <CatalogBrowser
        kind={tab === 'exercises' ? 'exercise' : 'stretch'}
        filter={filter}
        onFilterChange={(patch) => setFilter((prev) => ({ ...prev, ...patch }))}
        onOpen={(id) => {
          if (tab === 'exercises') router.push(routeHref(ROUTES.EXERCISE, { exerciseId: id }));
          else router.push(routeHref(ROUTES.STRETCH, { stretchId: id }));
        }}
        emptyAction={<NewEntryLinks onCreate={setCreating} size="default" />}
      />
      <ExerciseCreateSheet open={creating === 'exercise'} onOpenChange={(open) => !open && setCreating(null)} />
      <StretchCreateSheet open={creating === 'stretch'} onOpenChange={(open) => !open && setCreating(null)} />
    </Screen>
  );
};

export default LibraryPage;
