import { ChevronRightIcon } from 'lucide-react'
import { useSearchParams } from 'react-router'

import { type ProgramReviewFilter, useProgramReviews } from '@sportbot/api/entities/admin'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { formatDate } from '@/shared/lib/format'
import { pluralize } from '@front-cmdt/utils/pluralize'
import { LoadMore } from '@/shared/ui/kit/LoadMore'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Rise } from '@/shared/ui/kit/Reveal'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'
import { Tag } from '@/shared/ui/kit/Tag'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text, Title } from '@/shared/ui/kit/Typography'

const FILTERS: { value: ProgramReviewFilter; label: string }[] = [
  { value: 'queue', label: 'На проверке' },
  { value: 'published', label: 'В каталоге' },
]

const EMPTY: Record<ProgramReviewFilter, { title: string; description: string }> = {
  queue: { title: 'Проверять нечего', description: 'Все программы разобраны.' },
  published: { title: 'Каталог пуст', description: 'Пользователи ещё ничего не опубликовали.' },
}

// Программы пользователей: очередь на проверку или уже опубликованные — их можно снять или удалить
export const ProgramReviewsTab = () => {
  const [params, setParams] = useSearchParams()
  const filter = FILTERS.find(f => f.value === params.get('status'))?.value ?? 'queue'
  const reviews = useProgramReviews(filter)
  const published = filter === 'published'

  const setFilter = (next: ProgramReviewFilter) =>
    setParams(
      prev => {
        prev.set('status', next)
        return prev
      },
      { replace: true },
    )

  return (
    <div className='flex flex-col gap-2'>
      <Rise className='px-gutter'>
        <SoftTabs
          ariaLabel='Какие программы'
          options={FILTERS}
          value={filter}
          onValueChange={setFilter}
          stretch
        />
      </Rise>
      <QueryScreen
        key={filter}
        query={reviews}
        isEmpty={data => !data.pages[0]?.items?.length}
        empty={EMPTY[filter]}
      >
        {data =>
          data.pages
            .flatMap(page => page.items ?? [])
            .map(r => {
              const date = published ? r.publishedAt : r.reviewRequestedAt
              return (
                <Rise
                  key={r.id}
                  className='px-gutter'
                >
                  <Tile
                    to={`${buildPath(ROUTES.ADMIN_PROGRAM_REVIEW, { programId: r.id })}?status=${filter}`}
                    className='flex items-center gap-3'
                  >
                    <div className='flex min-w-0 flex-1 flex-col gap-2'>
                      <Title
                        as='h3'
                        size='md'
                        className='wrap-break-word'
                      >
                        {r.name}
                      </Title>
                      <Text
                        size='xs'
                        className='text-sb-ink/55'
                      >
                        {r.author ?? 'удалённый пользователь'}
                        {date && `, ${formatDate(date, 'd MMM')}`}
                        {r.pendingTagCount > 0 &&
                          `. ${pluralize(r.pendingTagCount, ['свой тег', 'своих тега', 'своих тегов'])} ждут решения`}
                      </Text>
                      {(r.textPending || r.pendingTagCount > 0) && (
                        <div className='flex flex-wrap gap-1.5'>
                          {r.textPending && (
                            <Tag tone='accent'>{r.publication === 'PUBLISHED' ? 'правка текста' : 'новая'}</Tag>
                          )}
                          {r.pendingTagCount > 0 && <Tag>свои теги</Tag>}
                        </div>
                      )}
                    </div>
                    <ChevronRightIcon
                      className='text-sb-ink/35 size-5 shrink-0'
                      aria-hidden
                    />
                  </Tile>
                </Rise>
              )
            })
        }
      </QueryScreen>
      <div className='px-gutter'>
        <LoadMore query={reviews} />
      </div>
    </div>
  )
}
