import { useLocalSearchParams } from 'expo-router';

import { useModerationRequest } from '@sportbot/api/entities/admin';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { formatDate } from '@/shared/lib/format';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';

import { RequestForm } from './components/RequestForm';

// Карточка заявки на модерацию и четыре исхода (frontend-tz, 14.3)
const AdminRequestPage = () => {
  const requestId = Number(useLocalSearchParams<{ requestId: string }>().requestId);
  const request = useModerationRequest(requestId);

  return (
    <Screen
      fullscreen
      header={
        <SoftTopBar
          backTo={routeHref(ROUTES.ADMIN, { tab: 'moderation' })}
          title="Заявка"
          subtitle={
            request.data &&
            `от ${request.data.author ?? 'удалённого пользователя'}, ${formatDate(request.data.createdAt, 'd MMM')}`
          }
        />
      }
      className="gap-8 pt-4"
    >
      <SoftQueryState query={request}>{(r) => <RequestForm request={r} />}</SoftQueryState>
    </Screen>
  );
};

export default AdminRequestPage;
