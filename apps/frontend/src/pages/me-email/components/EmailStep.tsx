import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import { linkEmailSchema, type LinkEmailValues } from '@sportbot/api/entities/link'
import { applyFieldErrors } from '@/shared/lib/form'
import { ScreenSection } from '@/shared/ui/kit/ScreenSection'
import { TextField } from '@/shared/ui/kit/TextField'
import { Text } from '@/shared/ui/kit/Typography'
import { Button } from '@/shared/ui/shadcn/animate-ui/components/buttons/button'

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
    <ScreenSection>
      <Text tone='soft'>Пришлём на адрес код из шести цифр.</Text>
      <form
        noValidate
        className='flex flex-col gap-4'
        onSubmit={handleSubmit(({ email }) => onSubmit(email).catch(error => applyFieldErrors(error, setError)))}
      >
        <TextField
          label='Почта'
          type='email'
          autoComplete='email'
          error={errors.email}
          {...register('email')}
        />
        <Button
          type='submit'
          size='lg'
          className='w-full'
          disabled={pending || secondsLeft > 0}
        >
          {secondsLeft > 0 ? `Получить код через ${secondsLeft} с` : 'Получить код'}
        </Button>
      </form>
    </ScreenSection>
  )
}
