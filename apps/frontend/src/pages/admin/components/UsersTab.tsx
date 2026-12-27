import { type AdminUsersSort, useAdminUsers } from '@sportbot/api/entities/admin'

import { useState } from 'react'

import { buildPath, ROUTES } from '@/shared/config/paths'
import { formatDate } from '@/shared/lib/format'
import { useDebouncedValue } from '@/shared/lib/hooks/use-debounced-value'
import { LoadMore } from '@/shared/ui/kit/LoadMore'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Rise } from '@/shared/ui/kit/Reveal'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SearchField } from '@/shared/ui/kit/SearchField'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'
import { Tag } from '@/shared/ui/kit/Tag'
import { Text } from '@/shared/ui/kit/Typography'

import { messengers, userFlags } from '../lib/user-labels'
import { USERS_SORT } from './users-sort'

// Пользователи: поиск и переход в карточку, где активность и блокировка (frontend-tz, 14.5)
export const UsersTab = () => {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<AdminUsersSort>('active')
  const users = useAdminUsers(useDebouncedValue(query.trim()), sort)

  return (
    <Rise className='px-gutter flex flex-col gap-3'>
      <SearchField
        value={query}
        onValueChange={setQuery}
        placeholder='Имя, @username или id'
      />
      <SoftTabs
        ariaLabel='Порядок списка'
        options={USERS_SORT}
        value={sort}
        onValueChange={setSort}
        stretch
      />
      <Text
        size='xs'
        className='text-sb-ink/55 px-2'
      >
        {sort === 'active' ? 'Тренировались за 30 дней' : 'Найдено'}: {users.data?.pages[0]?.meta?.total ?? '—'}
      </Text>
      <QueryScreen
        query={users}
        className=''
        isEmpty={data => !data.pages[0]?.items?.length}
        empty={{
          title: 'Никого не нашлось',
          description: sort === 'active' ? 'За 30 дней никто с таким именем не тренировался.' : 'Попробуй другое имя.',
        }}
      >
        {data => (
          <RowGroup>
            {data.pages
              .flatMap(page => page.items ?? [])
              .map(u => (
                <Row
                  key={u.id}
                  to={buildPath(ROUTES.ADMIN_USER, { userId: u.id })}
                  title={u.displayName}
                  meta={[
                    messengers(u),
                    `с ${formatDate(u.createdAt, 'd MMM yyyy')}`,
                    u.workouts30 ? `${u.workouts30} трен. за 30 дней` : null,
                    u.lastActiveAt ? `тренировка ${formatDate(u.lastActiveAt, 'd MMM')}` : 'не тренировался',
                  ]
                    .filter(Boolean)
                    .join(', ')}
                >
                  {userFlags(u).length > 0 && (
                    <div className='flex flex-wrap gap-1.5'>
                      {userFlags(u).map(flag => (
                        <Tag
                          key={flag}
                          tone={u.blocked ? 'danger' : 'neutral'}
                        >
                          {flag}
                        </Tag>
                      ))}
                    </div>
                  )}
                </Row>
              ))}
          </RowGroup>
        )}
      </QueryScreen>
      <LoadMore query={users} />
    </Rise>
  )
}
