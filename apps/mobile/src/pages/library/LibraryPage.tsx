import { useState } from 'react';
import { router } from 'expo-router';
import { View } from 'react-native';

import type { CatalogKind } from '@sportbot/api/entities/catalog';
import { DownloadMediaButton } from '@/features/download-catalog-media/DownloadMediaButton';
import { useIsGuest } from '@/shared/api';
import { routeHref, ROUTES } from '@/shared/config/routes';
import { Screen } from '@/shared/ui/kit/Screen';
import { ScreenTitle } from '@/shared/ui/kit/ScreenTitle';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { useCatalogBrowser } from '@/widgets/catalog/CatalogBrowser';
import { type CatalogFilterState, EMPTY_CATALOG_FILTER } from '@/widgets/catalog/catalog-filter';
import { ExerciseCreateSheet } from '@/widgets/catalog/ExerciseCreateSheet';
import { NewEntryLinks } from '@/widgets/catalog/NewEntryLinks';
import { StretchCreateSheet } from '@/widgets/catalog/StretchCreateSheet';

import { LibraryTabs, type LibraryTab } from './components/LibraryTabs';

// Справочник (frontend-tz, 11): упражнения и растяжки с поиском и фильтрами.
// «Мои» — отдельный экран со своими записями, вкладка в ряду разделов ведёт на него
const LibraryPage = () => {
  const [tab, setTab] = useState<LibraryTab>('exercises');
  const guest = useIsGuest();
  const [filter, setFilter] = useState<CatalogFilterState>(EMPTY_CATALOG_FILTER);
  // Какую запись создаём: шторки живут здесь, а не в кнопках — кнопки из пустого состояния пропадают с первой записью
  const [creating, setCreating] = useState<CatalogKind | null>(null);

  const catalog = useCatalogBrowser({
    kind: tab === 'exercises' ? 'exercise' : 'stretch',
    filter,
    onFilterChange: (patch) => setFilter((prev) => ({ ...prev, ...patch })),
    onOpen: (id) => {
      if (tab === 'exercises') router.push(routeHref(ROUTES.EXERCISE, { exerciseId: id }));
      else router.push(routeHref(ROUTES.STRETCH, { stretchId: id }));
    },
    emptyAction: <NewEntryLinks onCreate={setCreating} size="default" />,
  });

  return (
    <Screen
      refreshable
      list={catalog.list}
      header={
        <View className="gap-4 pt-4 pb-3">
          <ScreenTitle
            title="Справочник"
            action={
              tab === 'stretches' && (
                <SoftButton
                  to={routeHref(ROUTES.STRETCH_ROUTINES)}
                  size="sm"
                  className="min-h-11"
                  accessibilityLabel="Готовые комплексы"
                >
                  Комплексы
                </SoftButton>
              )
            }
          />
          <LibraryTabs
            value={tab}
            withMine={!guest}
            onValueChange={setTab}
            onMine={() => router.push(routeHref(ROUTES.LIBRARY_MINE))}
          />
        </View>
      }
      className="gap-4 pt-4"
    >
      <DownloadMediaButton />
      {catalog.header}
      <ExerciseCreateSheet open={creating === 'exercise'} onOpenChange={(open) => !open && setCreating(null)} />
      <StretchCreateSheet open={creating === 'stretch'} onOpenChange={(open) => !open && setCreating(null)} />
    </Screen>
  );
};

export default LibraryPage;
