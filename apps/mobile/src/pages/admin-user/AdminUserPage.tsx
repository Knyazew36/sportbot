import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import { useAdminUser } from '@sportbot/api/entities/admin';
import { useSportUser } from '@sportbot/api/entities/sport-user';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { SoftStickyFooter } from '@/shared/ui/kit/SoftStickyFooter';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';
import { StatTiles } from '@/shared/ui/kit/StatTiles';
import { Tag } from '@/shared/ui/kit/Tag';
import { messengers, userFlags } from '@/widgets/admin-user/user-labels';

import { BlockAction } from './components/BlockAction';
import { UserActivity } from './components/UserActivity';
import { UserProfile } from './components/UserProfile';
import { UserWorkouts } from './components/UserWorkouts';

// Карточка пользователя для поддержки: кто он, тренируется ли, что делал последним (frontend-tz, 14.5)
const AdminUserPage = () => {
  const userId = Number(useLocalSearchParams<{ userId: string }>().userId);
  const user = useAdminUser(userId);
  const me = useSportUser();
  // Админа и себя не блокируем: бэк это тоже запрещает
  const canBlock = user.data && !user.data.isAdmin && user.data.id !== me.data?.userId;

  return (
    <Screen
      fullscreen
      header={
        <SoftTopBar
          backTo={routeHref(ROUTES.ADMIN, { tab: 'users' })}
          title={user.data?.displayName ?? 'Пользователь'}
          subtitle={user.data && messengers(user.data)}
        />
      }
      footer={
        canBlock ? (
          <SoftStickyFooter>
            <BlockAction user={user.data!} />
          </SoftStickyFooter>
        ) : undefined
      }
      className="gap-6 pt-4"
    >
      <SoftQueryState query={user}>
        {(u) => (
          <>
            <View className="px-gutter gap-2">
              {userFlags(u).length > 0 ? (
                <View className="flex-row flex-wrap gap-1.5 px-1">
                  {userFlags(u).map((flag) => (
                    <Tag key={flag} tone={u.blocked ? 'danger' : 'neutral'}>
                      {flag}
                    </Tag>
                  ))}
                </View>
              ) : null}
              <StatTiles
                items={[
                  { label: 'тренировок', value: u.workoutsTotal },
                  { label: 'серия', value: u.currentStreak },
                  { label: 'лучшая', value: u.bestStreak },
                ]}
              />
            </View>
            <SoftSection title="Активность" aside="12 недель">
              <UserActivity user={u} />
            </SoftSection>
            <SoftSection title="Тренировки" aside="последние 20">
              <UserWorkouts workouts={u.recentWorkouts} />
            </SoftSection>
            <SoftSection title="Профиль">
              <UserProfile user={u} />
            </SoftSection>
          </>
        )}
      </SoftQueryState>
    </Screen>
  );
};

export default AdminUserPage;
