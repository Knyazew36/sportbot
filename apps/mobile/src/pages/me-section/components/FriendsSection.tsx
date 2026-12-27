import { Share } from 'react-native';
import { router } from 'expo-router';
import { Share2, UsersRound } from 'lucide-react-native';

import { useCreateInvite, useFriends } from '@sportbot/api/entities/social';

import { toAssetUrl } from '@/shared/api';
import { routeHref, ROUTES } from '@/shared/config/routes';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { PersonAvatar } from '@/shared/ui/kit/PersonAvatar';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftEmpty } from '@/shared/ui/kit/SoftEmpty';
import { SoftSection } from '@/shared/ui/kit/SoftSection';

// Друзья — порт pages/me-section/components/FriendsSection.tsx: список с серией и «сегодня тренировался»,
// приглашение через системное «Поделиться» — оно есть на любом телефоне, копировать ссылку не нужно
export const FriendsSection = ({ title }: { title?: string }) => {
  const friends = useFriends();
  const invite = useCreateInvite();

  const share = () =>
    invite.mutate(undefined, {
      onSuccess: (link) => void Share.share({ message: `${link.text}\n${link.url}`, url: link.url }),
    });

  return (
    <SoftSection title={title} aside={friends.data?.length ? `${friends.data.length} в списке` : undefined}>
      {friends.data?.length ? (
        <RowGroup>
          {friends.data.map((f) => (
            <Row
              key={f.id}
              onPress={() => router.push(routeHref(ROUTES.FRIEND, { friendId: f.id }))}
              lead={<PersonAvatar name={f.displayName} src={toAssetUrl(f.avatarUrl)} />}
              title={f.displayName}
              meta={[f.paused ? 'на паузе' : `серия ${f.currentStreak}`, f.trainedToday && 'сегодня тренировался']
                .filter(Boolean)
                .join(', ')}
            />
          ))}
        </RowGroup>
      ) : (
        <SoftEmpty
          icon={UsersRound}
          title="Друзей пока нет"
          description="Пригласи — будете видеть тренировки и серии друг друга."
        />
      )}
      <KeyButton icon={Share2} className="mt-2" loading={invite.isPending} onPress={share}>
        Пригласить друга
      </KeyButton>
    </SoftSection>
  );
};
