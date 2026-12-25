import { type AdminUser, type AdminUsersSort, useAdminUsers } from '@sportbot/api/entities/admin'

import { useState } from 'react'

import { buildPath, ROUTES } from '@/shared/config/paths'
import { formatDate } from '@/shared/lib/format'
import { useDebouncedValue } from '@/shared/lib/hooks/use-debounced-value'
import { List, ListLinkRow } from '@/shared/ui/kit/ListRow'
import { LoadMore } from '@/shared/ui/kit/LoadMore'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Rise } from '@/shared/ui/kit/Reveal'
import { SearchField } from '@/shared/ui/kit/SearchField'
import { Segmented } from '@/shared/ui/kit/Segmented'
import { Eyebrow, Text } from '@/shared/ui/kit/Typography'

import { USERS_SORT } from './users-sort'

export const messengers = (u: AdminUser) =>
  [u.telegramId && 'Telegram', u.maxId && 'MAX', u.username && `@${u.username}`].filter(Boolean).join(' · ')

// Состояние, ради которого админ открывает карточку: блок, недонастройка
const flags = (u: AdminUser) =>
  [u.isAdmin && 'админ', u.blocked && 'заблокирован', !u.onboarded && 'не прошёл настройку'].filter(Boolean).join(' · ')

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
      <Segmented
        options={USERS_SORT}
        value={sort}
        onValueChange={setSort}
        stretch
      />
      <Eyebrow>
        {sort === 'active' ? 'тренировались за 30 дней' : 'найдено'}: {users.data?.pages[0]?.meta?.total ?? '—'}
      </Eyebrow>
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
          <List>
            {data.pages
              .flatMap(page => page.items ?? [])
              .map(u => (
                <ListLinkRow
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
                    .join(' · ')}
                >
                  {flags(u) && (
                    <Text
                      size='xs'
                      tone={u.blocked ? 'danger' : 'muted'}
                      className='mt-1'
                    >
                      {flags(u)}
                    </Text>
                  )}
                </ListLinkRow>
              ))}
          </List>
        )}
      </QueryScreen>
      <LoadMore query={users} />
    </Rise>
  )
}
