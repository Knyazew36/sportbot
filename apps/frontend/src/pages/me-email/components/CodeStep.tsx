import { zodResolver } from '@hookform/resolvers/zod'
import { LinkIcon } from 'lucide-react'
import { useForm } from 'react-hook-form'

import {
  type ConfirmEmailLinkInput,
  confirmEmailLinkSchema,
  type ConfirmEmailLinkValues,
} from '@sportbot/api/entities/link'
import { CODE_LENGTH } from '@sportbot/api/entities/session'
import { applyFieldErrors } from '@/shared/lib/form'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField'
import { SoftSection } from '@/shared/ui/kit/SoftSection'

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
    <SoftSection note={<span className='wrap-break-word'>Отправили код на {email}. Он действует 15 минут.</span>}>
      <form
        noValidate
        className='flex flex-col gap-4'
        onSubmit={handleSubmit(values => onSubmit(values).catch(error => applyFieldErrors(error, setError)))}
      >
        <SoftFieldBox
          label='Код из письма'
          error={errors.code?.message}
        >
          <SoftInput
            inputMode='numeric'
            autoComplete='one-time-code'
            maxLength={CODE_LENGTH}
            {...register('code')}
          />
        </SoftFieldBox>
        {needsPassword && (
          <SoftFieldBox
            label='Новый пароль'
            hint='Не короче 8 символов — с ним будешь входить по почте.'
            error={errors.password?.message}
          >
            <SoftInput
              type='password'
              autoComplete='new-password'
              {...register('password')}
            />
          </SoftFieldBox>
        )}
        <KeyButton
          type='submit'
          icon={LinkIcon}
          disabled={pending}
        >
          Привязать почту
        </KeyButton>
      </form>
      <SoftButton
        variant='tonal'
        disabled={sending || secondsLeft > 0}
        onClick={onResend}
      >
        {secondsLeft > 0 ? `Отправить ещё раз через ${secondsLeft} с` : 'Отправить код ещё раз'}
      </SoftButton>
      <SoftButton
        variant='ghost'
        onClick={onChangeEmail}
      >
        Другой адрес
      </SoftButton>
    </SoftSection>
  )
}
