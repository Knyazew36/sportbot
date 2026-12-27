import { zodResolver } from '@hookform/resolvers/zod'
import { MailIcon } from 'lucide-react'
import { useForm } from 'react-hook-form'

import { linkEmailSchema, type LinkEmailValues } from '@sportbot/api/entities/link'
import { applyFieldErrors } from '@/shared/lib/form'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField'
import { SoftSection } from '@/shared/ui/kit/SoftSection'

type EmailStepProps = {
  defaultEmail: string
  pending: boolean
  /** Пауза перед следующим письмом */
  secondsLeft: number
  onSubmit: (email: string) => Promise<void>
}

export const EmailStep = ({ defaultEmail, pending, secondsLeft, onSubmit }: EmailStepProps) => {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LinkEmailValues>({ resolver: zodResolver(linkEmailSchema), defaultValues: { email: defaultEmail } })

  return (
    <SoftSection note='Пришлём на адрес код из шести цифр.'>
      <form
        noValidate
        className='flex flex-col gap-4'
        onSubmit={handleSubmit(({ email }) => onSubmit(email).catch(error => applyFieldErrors(error, setError)))}
      >
        <SoftFieldBox
          label='Почта'
          error={errors.email?.message}
        >
          <SoftInput
            type='email'
            autoComplete='email'
            lead={<MailIcon aria-hidden />}
            {...register('email')}
          />
        </SoftFieldBox>
        <KeyButton
          type='submit'
          icon={MailIcon}
          disabled={pending || secondsLeft > 0}
        >
          {secondsLeft > 0 ? `Получить код через ${secondsLeft} с` : 'Получить код'}
        </KeyButton>
      </form>
    </SoftSection>
  )
}
