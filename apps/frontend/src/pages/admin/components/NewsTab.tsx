import { useNewsAudience, useNewsList } from '@sportbot/api/entities/news'

import { formatDate } from '@/shared/lib/format'
import { QueryState } from '@/shared/ui/kit/QueryState'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text } from '@/shared/ui/kit/Typography'

import { NewsForm } from './NewsForm'

// Новости от бота: кому уйдёт, форма и итоги прошлых рассылок
export const NewsTab = () => {
  const audience = useNewsAudience()
  const news = useNewsList()

  return (
    <>
      <SoftSection
        title='Новость'
        aside={audience.data ? `получат ${audience.data.total}` : undefined}
      >
        <NewsForm audience={audience.data?.total} />
      </SoftSection>
      <SoftSection title='Отправленные'>
        <QueryState query={news}>
          {items => (
            <div className='px-gutter flex flex-col gap-2'>
              {!items.length && (
                <Text
                  size='sm'
                  className='text-sb-ink/55'
                >
                  Пока ничего не отправляли
                </Text>
              )}
              {items.map(item => (
                <Tile
                  key={item.id}
                  className='flex flex-col gap-2'
                >
                  <Text
                    size='sm'
                    className='line-clamp-4 whitespace-pre-line'
                  >
                    {item.text}
                  </Text>
                  <Text
                    size='xs'
                    className='text-sb-ink/55'
                  >
                    {formatDate(item.createdAt)} · {item.finishedAt ? 'доставлено' : 'отправляется'} {item.sent} из{' '}
                    {item.total}
                    {item.failed > 0 && ` · не дошло ${item.failed}`}
                  </Text>
                </Tile>
              ))}
            </div>
          )}
        </QueryState>
      </SoftSection>
    </>
  )
}
