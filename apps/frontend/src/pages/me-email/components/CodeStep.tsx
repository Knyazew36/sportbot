import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import {
  type ConfirmEmailLinkInput,
  confirmEmailLinkSchema,
  type ConfirmEmailLinkValues,
} from '@sportbot/api/entities/link'
import { CODE_LENGTH } from '@sportbot/api/entities/session'
import { applyFieldErrors } from '@/shared/lib/form'
import { ScreenSection } from '@/shared/ui/kit/ScreenSection'
import { TextField } from '@/shared/ui/kit/TextField'
import { Text } from '@/shared/ui/kit/Typography'
import { Button } from '@/shared/ui/shadcn/animate-ui/components/buttons/button'

type CodeStepProps = {
  email: string
  needsPassword: boolean
  pending: boolean
  sending: boolean
  secondsLeft: number
  onSubmit: (values: ConfirmEmailLinkValues) => Promise<void>
  onResend: () => void
  onChangeEmail: () => void
}

export const CodeStep = ({
  email,
  needsPassword,
  pending,
  sending,
  secondsLeft,
  onSubmit,
  onResend,
  onChangeEmail,
}: CodeStepProps) => {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ConfirmEmailLinkInput, unknown, ConfirmEmailLinkValues>({
    resolver: zodResolver(confirmEmailLinkSchema(needsPassword)),
    defaultValues: { code: '', password: '' },
  })

  return (
    <ScreenSection>
      <Text
        tone='soft'
        className='break-words'
      >
        Отправили код на {email}. Он действует 15 минут.
      </Text>
      <form
        noValidate
        className='flex flex-col gap-4'
        onSubmit={handleSubmit(values => onSubmit(values).catch(error => applyFieldErrors(error, setError)))}
      >
        <TextField
          label='Код из письма'
          inputMode='numeric'
          autoComplete='one-time-code'
          maxLength={CODE_LENGTH}
          error={errors.code}
          {...register('code')}
        />
        {needsPassword && (
          <TextField
            label='Новый пароль'
            type='password'
            autoComplete='new-password'
            description='Не короче 8 символов — с ним будешь входить по почте.'
            error={errors.password}
            {...register('password')}
          />
        )}
        <Button
          type='submit'
          size='lg'
          className='w-full'
          disabled={pending}
        >
          Привязать почту
        </Button>
      </form>
      <Button
        variant='outline'
        className='w-full'
        disabled={sending || secondsLeft > 0}
        onClick={onResend}
      >
        {secondsLeft > 0 ? `Отправить ещё раз через ${secondsLeft} с` : 'Отправить код ещё раз'}
      </Button>
      <Button
        variant='ghost'
        className='w-full'
        onClick={onChangeEmail}
      >
        Другой адрес
      </Button>
    </ScreenSection>
  )
}
