import { useModerationQueue } from '@sportbot/api/entities/admin'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { formatDate } from '@/shared/lib/format'
import { LoadMore } from '@/shared/ui/kit/LoadMore'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Rise } from '@/shared/ui/kit/Reveal'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { Tag } from '@/shared/ui/kit/Tag'

// Очередь заявок на модерацию: автор, запись, сколько похожих в справочнике (frontend-tz, 14.3)
export const ModerationTab = () => {
  const queue = useModerationQueue()

  return (
    <Rise className='px-gutter flex flex-col gap-3'>
      <QueryScreen
        query={queue}
        className=''
        isEmpty={data => !data.pages[0]?.items?.length}
        empty={{ title: 'Очередь пуста', description: 'Новые заявки придут сюда и сообщением от бота.' }}
      >
        {data => (
          <RowGroup>
            {data.pages
              .flatMap(page => page.items ?? [])
              .map(r => (
                <Row
                  key={r.id}
                  to={buildPath(ROUTES.ADMIN_REQUEST, { requestId: r.id })}
                  title={r.entry?.name ?? 'Запись удалена'}
                  meta={`от ${r.author ?? 'удалённого пользователя'}, ${formatDate(r.createdAt, 'd MMM')}`}
                >
                  <div className='flex flex-wrap gap-1.5'>
                    <Tag>{r.kind === 'exercise' ? 'упражнение' : 'растяжка'}</Tag>
                    {r.similar.length > 0 && <Tag tone='accent'>похожих: {r.similar.length}</Tag>}
                    {!r.entry?.text && <Tag>без описания</Tag>}
                  </div>
                </Row>
              ))}
          </RowGroup>
        )}
      </QueryScreen>
      <LoadMore query={queue} />
    </Rise>
  )
}
