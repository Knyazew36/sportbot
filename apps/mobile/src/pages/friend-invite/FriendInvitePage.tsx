import { router, useLocalSearchParams } from 'expo-router';
import { UserPlus } from 'lucide-react-native';

import { useAcceptInvite, useInvite } from '@sportbot/api/entities/social';

import { getApiErrorStatus } from '@/shared/api';
import { routeHref, ROUTES } from '@/shared/config/routes';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Screen } from '@/shared/ui/kit/Screen';
import { ScreenTitle } from '@/shared/ui/kit/ScreenTitle';
import { SoftEmpty } from '@/shared/ui/kit/SoftEmpty';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftStickyFooter } from '@/shared/ui/kit/SoftStickyFooter';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';

// Ссылка ведёт сюда снаружи — «Назад» уводит на «Сегодня», а не в пустую историю
const toToday = () => router.dismissTo(ROUTES.TODAY);

// Приглашение по ссылке: дружба заводится только по кнопке, сам переход по ссылке ничего не меняет
const FriendInvitePage = () => {
  const { code = '' } = useLocalSearchParams<{ code: string }>();
  const invite = useInvite(code);
  const accept = useAcceptInvite();
  const gone = getApiErrorStatus(invite.error) === 404;

  return (
    <Screen
      fullscreen
      header={<SoftTopBar onBack={toToday} title="Приглашение" />}
      footer={
        invite.data && !invite.data.own ? (
          <SoftStickyFooter>
            <KeyButton
              icon={UserPlus}
              loading={accept.isPending}
              onPress={() =>
                accept.mutate(code, {
                  onSuccess: ({ friendId }) => router.replace(routeHref(ROUTES.FRIEND, { friendId })),
                })
              }
            >
              Принять
            </KeyButton>
          </SoftStickyFooter>
        ) : undefined
      }
      className="gap-6 pt-4"
    >
      {gone ? (
        <SoftEmpty title="Ссылка устарела" description="Приглашение уже использовали или вышел срок." className="mt-10" />
      ) : (
        <SoftQueryState query={invite}>
          {({ senderName, own }) => (
            <ScreenTitle
              title={own ? 'Это твоя ссылка' : `${senderName} зовёт в друзья`}
              description={
                own
                  ? 'Отправь её другу.'
                  : 'Друзья видят тренировки, серию, нагрузку и веса друг друга. Вес тела — нет.'
              }
            />
          )}
        </SoftQueryState>
      )}
    </Screen>
  );
};

export default FriendInvitePage;
