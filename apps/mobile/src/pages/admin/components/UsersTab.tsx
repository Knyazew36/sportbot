import { useState } from 'react';
import { View } from 'react-native';

import { type AdminUsersSort, useAdminUsers } from '@sportbot/api/entities/admin';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { formatDate } from '@/shared/lib/format';
import { useDebouncedValue } from '@/shared/lib/hooks/use-debounced-value';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftSearchField } from '@/shared/ui/kit/SoftSearchField';
import { SoftTabs } from '@/shared/ui/kit/SoftTabs';
import { Tag } from '@/shared/ui/kit/Tag';
import { Text } from '@/shared/ui/kit/Typography';
import { messengers, userFlags } from '@/widgets/admin-user/user-labels';
import { SoftLoadMore } from '@/widgets/catalog/SoftLoadMore';

const USERS_SORT: { value: AdminUsersSort; label: string }[] = [
  { value: 'active', label: 'Активные' },
  { value: 'recent', label: 'Недавние' },
  { value: 'new', label: 'Новые' },
];

// Пользователи: поиск и переход в карточку, где активность и блокировка (frontend-tz, 14.5)
export const UsersTab = () => {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<AdminUsersSort>('active');
  const users = useAdminUsers(useDebouncedValue(query.trim()), sort);

  return (
    <View className="px-gutter gap-3">
      <SoftSearchField value={query} onValueChange={setQuery} placeholder="Имя, @username или id" />
      <SoftTabs ariaLabel="Порядок списка" options={USERS_SORT} value={sort} onValueChange={setSort} stretch />
      <Text size="xs" className="px-2 text-sb-ink/55">
        {`${sort === 'active' ? 'Тренировались за 30 дней' : 'Найдено'}: ${users.data?.pages[0]?.meta?.total ?? '—'}`}
      </Text>
      <SoftQueryState
        query={users}
        className=""
        isEmpty={(data) => !data.pages[0]?.items?.length}
        empty={{
          title: 'Никого не нашлось',
          description: sort === 'active' ? 'За 30 дней никто с таким именем не тренировался.' : 'Попробуй другое имя.',
        }}
      >
        {(data) => (
          <RowGroup>
            {data.pages
              .flatMap((page) => page.items ?? [])
              .map((u) => (
                <Row
                  key={u.id}
                  to={routeHref(ROUTES.ADMIN_USER, { userId: u.id })}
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
                  {userFlags(u).length > 0 ? (
                    <View className="flex-row flex-wrap gap-1.5">
                      {userFlags(u).map((flag) => (
                        <Tag key={flag} tone={u.blocked ? 'danger' : 'neutral'}>
                          {flag}
                        </Tag>
                      ))}
                    </View>
                  ) : null}
                </Row>
              ))}
          </RowGroup>
        )}
      </SoftQueryState>
      <SoftLoadMore query={users} />
    </View>
  );
};
