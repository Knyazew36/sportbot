import { View } from 'react-native';

import { useSportUser } from '@sportbot/api/entities/sport-user';

import { useHasGuestRecords, useIsGuest, useKnownUserId, useRejectedCopy } from '@/shared/api';
import { useProfile } from '@/shared/local/entities/profile';

import { Screen } from '@/shared/ui/kit/Screen';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';

import { SessionExpiredBanner } from '@/widgets/session-expired/SessionExpiredBanner';

import { EraseGuestButton } from '@/features/erase-guest/EraseGuestButton';

import { AccountCard } from './components/AccountCard';
import { AdminTile } from './components/AdminTile';
import { GuestCard } from './components/GuestCard';
import { GuestRecordsCard } from './components/GuestRecordsCard';
import { RejectedCopyCard } from './components/RejectedCopyCard';
import { LogoutButton } from '@/features/logout/LogoutButton';
import { FeedbackButton } from '@/features/send-feedback/FeedbackButton';
import { Creators } from './components/Creators';
import { AppVersion } from './components/AppVersion';
import { SectionList } from './components/SectionList';

// Профиль — порт pages/me: кто ты и список разделов, пункты — на экранах разделов
const MePage = () => {
  const profile = useProfile();
  const guest = useIsGuest();
  const userId = useKnownUserId();
  const hasRecords = useHasGuestRecords(userId);
  const rejectedCopy = useRejectedCopy(userId);
  // Гость на сервер не ходит
  const isAdmin = !!useSportUser({ enabled: !guest }).data?.isAdmin;

  return (
    <Screen className="gap-3 pt-3">
      <SessionExpiredBanner />
      {!guest && hasRecords && <GuestRecordsCard />}
      {!guest && rejectedCopy && <RejectedCopyCard copyId={rejectedCopy} />}
      <SoftQueryState query={profile}>
        {(p) => (
          <>
            {guest ? <GuestCard /> : <AccountCard profile={p} />}
            {!guest && isAdmin && <AdminTile />}
            {/* Гостю слать нечем: обращение принимается только от аккаунта */}
            {!guest && <FeedbackButton />}
            <SectionList profile={p} />
            <Creators />
            <View className="px-gutter mt-3">{guest ? <EraseGuestButton /> : <LogoutButton />}</View>
            <AppVersion />
          </>
        )}
      </SoftQueryState>
    </Screen>
  );
};

export default MePage;
