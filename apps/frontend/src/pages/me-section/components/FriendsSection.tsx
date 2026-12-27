import { Share2Icon, UsersRoundIcon } from 'lucide-react'

import { useCreateInvite, useFriends } from '@sportbot/api/entities/social'
import { toAssetUrl } from '@/shared/api'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { notifySuccess } from '@/shared/lib/notify'
import { shareLink } from '@/shared/miniapp'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { PersonAvatar } from '@/shared/ui/kit/PersonAvatar'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftEmpty } from '@/shared/ui/kit/SoftEmpty'
import { SoftSection } from '@/shared/ui/kit/SoftSection'

// Друзья (frontend-tz, 13.6): список с серией и «сегодня тренировался», приглашение через «Поделиться»
export const FriendsSection = ({ title }: { title?: string }) => {
  const friends = useFriends()
  const invite = useCreateInvite()

  const share = () =>
    invite.mutate(undefined, {
      onSuccess: async link => {
        // Где штатного «Поделиться» нет, ссылка копируется — об этом стоит сказать
        if ((await shareLink(link.url, link.text)) === 'copied') notifySuccess('Ссылка скопирована')()
      },
    })

  return (
    <SoftSection
      title={title}
      aside={friends.data?.length ? `${friends.data.length} в списке` : undefined}
    >
      {friends.data?.length ? (
        <RowGroup>
          {friends.data.map(f => (
            <Row
              key={f.id}
              to={buildPath(ROUTES.FRIEND, { friendId: f.id })}
              lead={
                <PersonAvatar
                  name={f.displayName}
                  src={toAssetUrl(f.avatarUrl)}
                />
              }
              title={f.displayName}
              meta={[f.paused ? 'на паузе' : `серия ${f.currentStreak}`, f.trainedToday && 'сегодня тренировался']
                .filter(Boolean)
                .join(', ')}
            />
          ))}
        </RowGroup>
      ) : (
        <SoftEmpty
          icon={UsersRoundIcon}
          title='Друзей пока нет'
          description='Пригласи — будете видеть тренировки и серии друг друга.'
        />
      )}
      <KeyButton
        icon={Share2Icon}
        className='mt-2'
        disabled={invite.isPending}
        onClick={share}
      >
        Пригласить друга
      </KeyButton>
    </SoftSection>
  )
}
