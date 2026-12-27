import { View } from 'react-native';

import type { Profile } from '@sportbot/api/entities/profile';
import { useSportUser } from '@sportbot/api/entities/sport-user';

import { useIsGuest } from '@/shared/api';
import { ME_SECTIONS } from '@/shared/config/me-sections';
import { ROUTES } from '@/shared/config/routes';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';

import { useGuestSectionMeta, useSectionMeta } from '../model/use-section-meta';

type ListProps = { profile: Profile; meta: ReturnType<typeof useSectionMeta> };

// Разделы списком: каждый открывает экран со своими пунктами.
// На паузе строка тренировок синяя — это состояние, о котором стоит помнить
const Rows = ({ profile, meta }: ListProps) => {
  const paused = !!profile.pause && !profile.pause.expired;
  // Гость на сервер не ходит
  const isAdmin = !!useSportUser({ enabled: !useIsGuest() }).data?.isAdmin;

  return (
    <View className="px-gutter">
      <RowGroup>
        {ME_SECTIONS.filter((section) => isAdmin || !section.adminOnly).map(({ slug, title, icon }) => (
          <Row
            key={slug}
            to={{ pathname: ROUTES.ME_SECTION, params: { section: slug } }}
            icon={icon}
            title={title}
            meta={meta[slug]}
            tone={slug === 'training' && paused ? 'accent' : 'default'}
          />
        ))}
      </RowGroup>
    </View>
  );
};

// Два компонента, а не флаг в хуке: сводки друзей и мессенджеров ходят на сервер
const AccountSections = ({ profile }: { profile: Profile }) => <Rows profile={profile} meta={useSectionMeta(profile)} />;

const GuestSections = ({ profile }: { profile: Profile }) => (
  <Rows profile={profile} meta={useGuestSectionMeta(profile)} />
);

export const SectionList = ({ profile }: { profile: Profile }) =>
  useIsGuest() ? <GuestSections profile={profile} /> : <AccountSections profile={profile} />;
