import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import {
  type LinkState,
  type UnlinkEmailInput,
  unlinkEmailSchema,
  type UnlinkEmailValues,
  useUnlinkEmail,
} from '@sportbot/api/entities/link'
import { getAccessToken } from '@/shared/api'
import { applyFieldErrors } from '@/shared/lib/form'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text, Title } from '@/shared/ui/kit/Typography'

import { clearLinkDraft } from '../lib/link-draft'

type UnlinkEmailProps = {
  email: NonNullable<LinkState['email']>
  canUnlink: boolean
  onDone: () => void
}

// Отвязка с подтверждением: что случится и, если вход по токену, текущий пароль
export const UnlinkEmail = ({ email, canUnlink, onDone }: UnlinkEmailProps) => {
  const unlink = useUnlinkEmail()
  // Вход по данным мессенджера сам доказывает владение — пароль сервер спрашивает только с токеном
  const needsPassword = email.hasPassword && !!getAccessToken()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<UnlinkEmailInput, unknown, UnlinkEmailValues>({
    resolver: zodResolver(unlinkEmailSchema(needsPassword)),
    defaultValues: { currentPassword: '' },
  })

  return (
    <SoftSection>
      <Tile className='flex flex-col gap-2'>
        <Title
          as='h2'
          size='lg'
          className='break-all'
        >
          {email.address}
        </Title>
        <Text
          size='sm'
          className='text-sb-ink/70'
        >
          {canUnlink
            ? 'Войти по почте больше не получится. Остальные устройства, где вход был по почте, выйдут из аккаунта.'
            : 'Это единственный способ входа. Сначала привяжи мессенджер.'}
        </Text>
      </Tile>
      {canUnlink && (
        <form
          noValidate
          className='flex flex-col gap-4'
          onSubmit={handleSubmit(values =>
            unlink
              .mutateAsync(values)
              .then(() => {
                clearLinkDraft()
                onDone()
              })
              .catch(error => applyFieldErrors(error, setError)),
          )}
        >
          {needsPassword && (
            <SoftFieldBox
              label='Текущий пароль'
              error={errors.currentPassword?.message}
            >
              <SoftInput
                type='password'
                autoComplete='current-password'
                {...register('currentPassword')}
              />
            </SoftFieldBox>
          )}
          <SoftButton
            type='submit'
            variant='danger'
            size='lg'
            disabled={unlink.isPending}
          >
            Отвязать почту
          </SoftButton>
        </form>
      )}
    </SoftSection>
  )
}
