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
import { ScreenSection } from '@/shared/ui/kit/ScreenSection'
import { TextField } from '@/shared/ui/kit/TextField'
import { Text } from '@/shared/ui/kit/Typography'
import { Button } from '@/shared/ui/shadcn/animate-ui/components/buttons/button'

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
    <ScreenSection>
      <Text
        size='lg'
        className='break-all'
      >
        {email.address}
      </Text>
      {canUnlink ? (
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
          <Text tone='soft'>
            Войти по почте больше не получится. Остальные устройства, где вход был по почте, выйдут из аккаунта.
          </Text>
          {needsPassword && (
            <TextField
              label='Текущий пароль'
              type='password'
              autoComplete='current-password'
              error={errors.currentPassword}
              {...register('currentPassword')}
            />
          )}
          <Button
            type='submit'
            variant='destructive'
            size='lg'
            className='w-full'
            disabled={unlink.isPending}
          >
            Отвязать почту
          </Button>
        </form>
      ) : (
        <Text tone='soft'>Это единственный способ входа. Сначала привяжи мессенджер.</Text>
      )}
    </ScreenSection>
  )
}
