import { useState } from 'react';
import { router } from 'expo-router';
import { Send } from 'lucide-react-native';
import { RefreshControl, ScrollView, useWindowDimensions, View } from 'react-native';
import { TabView } from 'react-native-tab-view';

import {
  type CatalogKind,
  ENTRY_STATE_LABEL,
  type EntryState,
  entryState,
  type MyEntry,
  useMyEntries,
  usePublishEntry,
} from '@sportbot/api/entities/catalog';
import { routeHref, ROUTES } from '@/shared/config/routes';
import { formatDate } from '@/shared/lib/format';
import { useRefresh } from '@/shared/sync/use-refresh';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftTabs } from '@/shared/ui/kit/SoftTabs';
import { Text } from '@/shared/ui/kit/Typography';
import { SoftLoadMore } from '@/widgets/catalog/SoftLoadMore';

const KIND_OPTIONS = [
  { value: 'exercise' as const, label: 'Упражнения' },
  { value: 'stretch' as const, label: 'Растяжки' },
] as const;

const ROUTES_CONFIG = KIND_OPTIONS.map(({ value, label }) => ({ key: value, title: label }));

const STATE_HINT: Partial<Record<EntryState, string>> = {
  PRIVATE: 'видна только тебе',
  PENDING: 'ждёт администратора',
  UNPUBLISHED: 'у тебя остаётся',
};

// Опубликовать можно личную, отклонённую и снятую — заявка уходит заново
const CAN_PUBLISH: EntryState[] = ['PRIVATE', 'REJECTED', 'UNPUBLISHED'];

const entryPath = (e: MyEntry) => {
  if (e.kind === 'exercise') return routeHref(ROUTES.EXERCISE, { exerciseId: e.id });
  return routeHref(ROUTES.STRETCH, { stretchId: e.id });
};

const EntriesList = ({ kind }: { kind: CatalogKind }) => {
  const entries = useMyEntries(kind);
  const publish = usePublishEntry();
  const { refreshing, refresh } = useRefresh();

  return (
    <ScrollView
      className="flex-1"
      contentContainerClassName="px-gutter gap-4 pt-4 pb-8"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={refresh}
          tintColorClassName="accent-primary"
          colorsClassName="accent-primary"
        />
      }
    >
      <SoftQueryState
        query={entries}
        className=""
        isEmpty={(data) => !data.pages[0]?.items?.length}
        empty={{
          title: kind === 'exercise' ? 'Своих упражнений нет' : 'Своих растяжек нет',
          // Кнопка добавления — в подвале экрана, здесь её не дублируем
          description: 'Не нашёл нужное в справочнике — добавь своё кнопкой ниже. Оно сразу доступно тебе.',
        }}
      >
        {(data) => (
          <View className="gap-4">
            <RowGroup>
              {data.pages
                .flatMap((page) => page.items ?? [])
                .map((e) => {
                  const state = entryState(e);
                  const reason = state !== 'PUBLISHED' ? e.reason : null;
                  const canPublish = CAN_PUBLISH.includes(state);
                  return (
                    <Row
                      key={e.id}
                      title={e.name}
                      meta={[ENTRY_STATE_LABEL[state], STATE_HINT[state], formatDate(e.createdAt, 'd MMMM')]
                        .filter(Boolean)
                        .join(', ')}
                      onPress={() => router.push(entryPath(e))}
                    >
                      {reason || canPublish ? (
                        <View className="items-start gap-2">
                          {reason ? <Text size="sm">«{reason}»</Text> : null}
                          {canPublish && (
                            <SoftButton
                              variant="tonal"
                              size="sm"
                              icon={Send}
                              className="min-h-11"
                              loading={publish.isPending}
                              onPress={() => publish.mutate({ kind: e.kind, id: e.id })}
                            >
                              Опубликовать
                            </SoftButton>
                          )}
                        </View>
                      ) : null}
                    </Row>
                  );
                })}
            </RowGroup>
            <SoftLoadMore query={entries} />
          </View>
        )}
      </SoftQueryState>
    </ScrollView>
  );
};

// Свои записи и их публикация в общий справочник (frontend-tz, 11.5).
// Вкладки «Упражнения»/«Растяжки» листаются свайпом, вкладки сверху — тот же TabView
export const MyEntries = () => {
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const kind = ROUTES_CONFIG[index].key as CatalogKind;

  return (
    <TabView
      style={{ flex: 1 }}
      navigationState={{ index, routes: ROUTES_CONFIG }}
      onIndexChange={setIndex}
      initialLayout={{ width }}
      renderScene={({ route }) => <EntriesList kind={route.key as CatalogKind} />}
      renderTabBar={() => (
        <View className="px-gutter">
          <SoftTabs<CatalogKind>
            ariaLabel="Мои записи"
            options={KIND_OPTIONS}
            value={kind}
            onValueChange={(k) => setIndex(k === 'exercise' ? 0 : 1)}
            size="sm"
            stretch
          />
        </View>
      )}
    />
  );
};
