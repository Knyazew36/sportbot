import { CameraIcon, CheckIcon } from 'lucide-react'

import { useRef } from 'react'

import { MESSENGER_LABEL, useLinkState } from '@sportbot/api/entities/link'
import { type Profile, useUploadAvatar } from '@sportbot/api/entities/profile'
import { useSportUser } from '@sportbot/api/entities/sport-user'
import { toAssetUrl } from '@/shared/api'
import { PersonAvatar } from '@/shared/ui/kit/PersonAvatar'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text, Title } from '@/shared/ui/kit/Typography'

const ROLE = { MALE: 'спортсмен', FEMALE: 'спортсменка' } as const

// Камера поверх фото — сменить; при первом входе фото берётся из мессенджера
const CardPhoto = ({ profile }: { profile: Profile }) => {
  const upload = useUploadAvatar()
  const input = useRef<HTMLInputElement>(null)

  return (
    <div className='relative shrink-0'>
      <PersonAvatar
        name={profile.displayName}
        src={toAssetUrl(profile.avatarUrl)}
        tone='accent'
        size='xl'
      />
      <SoftButton
        variant='paper'
        size='icon-sm'
        aria-label={profile.avatarUrl ? 'Сменить фото' : 'Загрузить фото'}
        disabled={upload.isPending}
        onClick={() => input.current?.click()}
        className='absolute -right-2 -bottom-1'
      >
        <CameraIcon aria-hidden />
      </SoftButton>
      <input
        ref={input}
        type='file'
        accept='image/jpeg,image/png,image/webp'
        className='sr-only'
        onChange={event => {
          const file = event.target.files?.[0]
          if (file) upload.mutate(file)
          // Тот же файл ещё раз — тоже событие
          event.target.value = ''
        }}
      />
    </div>
  )
}

// Кто ты в Спортботе одним взглядом: фото, имя и где на связи
export const AccountCard = ({ profile }: { profile: Profile }) => {
  const me = useSportUser()
  const links = useLinkState()
  const linked = links.data?.linked ?? []
  const about = [profile.gender && ROLE[profile.gender], me.data && `участник № ${me.data.userId}`]
    .filter(Boolean)
    .join(', ')

  return (
    <Tile className='flex items-center gap-5'>
      <CardPhoto profile={profile} />
      <div className='flex min-w-0 flex-1 flex-col gap-1.5'>
        <Title
          as='h1'
          size='2xl'
          className='text-sb-ink'
        >
          {profile.displayName}
        </Title>
        {about && (
          <Text
            size='xs'
            className='text-sb-ink/55'
          >
            {about}
          </Text>
        )}
        {linked.length > 0 && (
          <Text
            size='xs'
            className='text-sb-ink flex items-center gap-1.5 font-medium'
          >
            <CheckIcon
              className='text-sb-blue size-4 shrink-0'
              aria-hidden
            />
            на связи: {linked.map(m => MESSENGER_LABEL[m]).join(', ')}
          </Text>
        )}
      </div>
    </Tile>
  )
}
