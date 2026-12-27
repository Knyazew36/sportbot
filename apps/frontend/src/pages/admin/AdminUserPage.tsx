import { BanIcon, RotateCcwIcon } from 'lucide-react'
import { useParams } from 'react-router'

import { type AdminUserDetail, useAdminUser, useBlockUser, useUnblockUser } from '@sportbot/api/entities/admin'
import { useSportUser } from '@sportbot/api/entities/sport-user'
import { ROUTES } from '@/shared/config/paths'
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Rise } from '@/shared/ui/kit/Reveal'
import { Screen, StickyFooter } from '@/shared/ui/kit/Screen'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'
import { StatTiles } from '@/shared/ui/kit/StatTiles'
import { Tag } from '@/shared/ui/kit/Tag'
import { UserActivity } from './components/UserActivity'
import { UserProfile } from './components/UserProfile'
import { UserWorkouts } from './components/UserWorkouts'
import { messengers, userFlags } from './lib/user-labels'

const BACK = `${ROUTES.ADMIN}?tab=users`

const BlockAction = ({ user }: { user: AdminUserDetail }) => {
  const block = useBlockUser()
  const unblock = useUnblockUser()

  return (
    <ConfirmAction
      trigger={
        <SoftButton
          variant={user.blocked ? 'tonal' : 'danger'}
          size='lg'
          className='w-full'
        />
      }
      title={user.blocked ? `Разблокировать ${user.displayName}?` : `Заблокировать ${user.displayName}?`}
      description={
        user.blocked
          ? 'Пользователь снова сможет открыть приложение и писать боту.'
          : 'Приложение покажет «Доступ закрыт», бот перестанет отвечать. Данные сохранятся.'
      }
      confirmLabel={user.blocked ? 'Разблокировать' : 'Заблокировать'}
      confirmVariant={user.blocked ? 'default' : 'destructive'}
      onConfirm={() => (user.blocked ? unblock.mutateAsync(user.id) : block.mutateAsync(user.id))}
    >
      {user.blocked ? <RotateCcwIcon aria-hidden /> : <BanIcon aria-hidden />}
      {user.blocked ? 'Разблокировать' : 'Заблокировать'}
    </ConfirmAction>
  )
}

// Карточка пользователя для поддержки: кто он, тренируется ли, что делал последним (frontend-tz, 14.5)
const AdminUserPage = () => {
  const userId = Number(useParams().userId)
  const user = useAdminUser(userId)
  const me = useSportUser()
  // Админа и себя не блокируем: бэк это тоже запрещает
  const canBlock = user.data && !user.data.isAdmin && user.data.id !== me.data?.userId

  return (
    <Screen
      header={
        <SoftTopBar
          sticky
          backTo={BACK}
          title={user.data?.displayName ?? 'Пользователь'}
          subtitle={user.data && messengers(user.data)}
        />
      }
      footer={
        canBlock && (
          <StickyFooter className='block'>
            <BlockAction user={user.data} />
          </StickyFooter>
        )
      }
      className='gap-6 pt-4'
    >
      <QueryScreen query={user}>
        {u => (
          <>
            <Rise className='px-gutter flex flex-col gap-2'>
              {userFlags(u).length > 0 && (
                <div className='flex flex-wrap gap-1.5 px-1'>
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
              <StatTiles
                items={[
                  { label: 'тренировок', value: u.workoutsTotal },
                  { label: 'серия', value: u.currentStreak },
                  { label: 'лучшая', value: u.bestStreak },
                ]}
              />
            </Rise>
            <SoftSection
              title='Активность'
              aside='12 недель'
            >
              <UserActivity user={u} />
            </SoftSection>
            <SoftSection
              title='Тренировки'
              aside='последние 20'
            >
              <UserWorkouts workouts={u.recentWorkouts} />
            </SoftSection>
            <SoftSection title='Профиль'>
              <UserProfile user={u} />
            </SoftSection>
          </>
        )}
      </QueryScreen>
    </Screen>
  )
}

export default AdminUserPage
