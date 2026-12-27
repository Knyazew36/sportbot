import { MESSENGER_LABEL, useLinkState } from '@sportbot/api/entities/link'
import { type Profile, useAvatarFromMessenger, useRemoveAvatar } from '@sportbot/api/entities/profile'
import { toAssetUrl } from '@/shared/api'
import { PersonAvatar } from '@/shared/ui/kit/PersonAvatar'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { Tile } from '@/shared/ui/kit/Tile'

// Фото: сменить — камерой на карточке профиля, здесь — убрать или забрать из мессенджера
export const PhotoSection = ({ profile, title }: { profile: Profile; title?: string }) => {
  const links = useLinkState()
  const remove = useRemoveAvatar()
  const fromMessenger = useAvatarFromMessenger()
  const linked = links.data?.linked ?? []

  return (
    <SoftSection title={title}>
      <Tile className='flex items-center gap-4'>
        <PersonAvatar
          name={profile.displayName}
          src={toAssetUrl(profile.avatarUrl)}
          tone='accent'
          size='lg'
        />
        <div className='flex min-w-0 flex-wrap gap-2'>
          {profile.avatarUrl ? (
            <SoftButton
              variant='tonal'
              size='sm'
              disabled={remove.isPending}
              onClick={() => remove.mutate()}
            >
              Убрать фото
            </SoftButton>
          ) : (
            // Фото нет — сам убрал или в мессенджере его не нашлось при входе: предлагаем забрать оттуда
            linked.map(m => (
              <SoftButton
                key={m}
                variant='tonal'
                size='sm'
                disabled={fromMessenger.isPending}
                onClick={() => fromMessenger.mutate(m)}
              >
                Взять фото из {MESSENGER_LABEL[m]}
              </SoftButton>
            ))
          )}
        </div>
      </Tile>
    </SoftSection>
  )
}
