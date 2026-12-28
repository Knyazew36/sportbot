import { View } from 'react-native';

import { useModerationQueue } from '@sportbot/api/entities/admin';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { formatDate } from '@/shared/lib/format';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { Tag } from '@/shared/ui/kit/Tag';
import { SoftLoadMore } from '@/widgets/catalog/SoftLoadMore';

// Очередь заявок на модерацию: автор, запись, сколько похожих в справочнике (frontend-tz, 14.3)
export const ModerationTab = () => {
  const queue = useModerationQueue();

  return (
    <View className="px-gutter gap-3">
      <SoftQueryState
        query={queue}
        className=""
        isEmpty={(data) => !data.pages[0]?.items?.length}
        empty={{ title: 'Очередь пуста', description: 'Новые заявки придут сюда и сообщением от бота.' }}
      >
        {(data) => (
          <RowGroup>
            {data.pages
              .flatMap((page) => page.items ?? [])
              .map((r) => (
                <Row
                  key={r.id}
                  to={routeHref(ROUTES.ADMIN_REQUEST, { requestId: r.id })}
                  title={r.entry?.name ?? 'Запись удалена'}
                  meta={`от ${r.author ?? 'удалённого пользователя'}, ${formatDate(r.createdAt, 'd MMM')}`}
                >
                  <View className="flex-row flex-wrap gap-1.5">
                    <Tag>{r.kind === 'exercise' ? 'упражнение' : 'растяжка'}</Tag>
                    {r.similar.length > 0 ? <Tag tone="accent">{`похожих: ${r.similar.length}`}</Tag> : null}
                    {!r.entry?.text ? <Tag>без описания</Tag> : null}
                  </View>
                </Row>
              ))}
          </RowGroup>
        )}
      </SoftQueryState>
      <SoftLoadMore query={queue} />
    </View>
  );
};
