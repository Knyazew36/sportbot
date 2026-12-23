import { useHasGuestRecords, useIsGuest, useKnownUserId, useRejectedCopy } from '@/shared/api';
import { useProfile } from '@/shared/local/entities/profile';

import { QueryState } from '@/shared/ui/kit/QueryState';
import { Screen } from '@/shared/ui/kit/Screen';
import { ScreenHeader } from '@/shared/ui/kit/ScreenHeader';

import { SessionExpiredBanner } from '@/widgets/session-expired/SessionExpiredBanner';

import { EraseGuestButton } from '@/features/erase-guest/EraseGuestButton';

import { AccountCard } from './components/AccountCard';
import { GuestCard } from './components/GuestCard';
import { GuestRecordsCard } from './components/GuestRecordsCard';
import { RejectedCopyCard } from './components/RejectedCopyCard';
import { LogoutButton } from '@/features/logout/LogoutButton';
// import { DeveloperTicket } from './components/DeveloperTicket';
import { AppVersion } from './components/AppVersion';
import { SectionButtons } from './components/SectionButtons';

// Профиль — порт pages/me: карта участника и кнопки разделов, пункты — на экранах разделов
const MePage = () => {
  const profile = useProfile();
  const guest = useIsGuest();
  const userId = useKnownUserId();
  const hasRecords = useHasGuestRecords(userId);
  const rejectedCopy = useRejectedCopy(userId);

  return (
    <Screen header={<ScreenHeader title="Профиль" />} className="gap-10">
      <SessionExpiredBanner />
      {!guest && hasRecords && <GuestRecordsCard />}
      {!guest && rejectedCopy && <RejectedCopyCard copyId={rejectedCopy} />}
      <QueryState query={profile}>
        {(p) => (
          <>
            {guest ? <GuestCard /> : <AccountCard profile={p} />}
            <SectionButtons profile={p} />
            {/* Блок разработчика временно скрыт */}
            {/* <DeveloperTicket /> */}
            {guest ? <EraseGuestButton /> : <LogoutButton />}
            <AppVersion />
          </>
        )}
      </QueryState>
    </Screen>
  );
};

export default MePage;
