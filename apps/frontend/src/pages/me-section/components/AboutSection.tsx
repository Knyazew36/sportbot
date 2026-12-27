import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'

import { displayNameSchema, type DisplayNameValues, type Profile, useUpdateProfile } from '@sportbot/api/entities/profile'
import { sportUserKeys } from '@sportbot/api/entities/sport-user'
import { applyFieldErrors } from '@/shared/lib/form'
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField'
import { SoftSection } from '@/shared/ui/kit/SoftSection'

import { GenderField } from './GenderField'

// Имя, которое видят друзья: сохраняется при уходе из поля
const NameForm = ({ profile }: { profile: Profile }) => {
  const update = useUpdateProfile()
  const queryClient = useQueryClient()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<DisplayNameValues>({
    resolver: zodResolver(displayNameSchema),
    values: { displayName: profile.displayName },
  })

  const save = handleSubmit(({ displayName }) => {
    if (displayName === profile.displayName) return
    return update
      .mutateAsync({ displayName })
      .then(() => queryClient.invalidateQueries({ queryKey: sportUserKeys.me }))
      .catch(error => applyFieldErrors(error, setError))
  })

  return (
    <form onSubmit={save}>
      <SoftFieldBox
        label='Имя для друзей'
        error={errors.displayName?.message}
      >
        <SoftInput {...register('displayName', { onBlur: () => void save() })} />
      </SoftFieldBox>
    </form>
  )
}

// Имя и пол: имя видят друзья, пол заодно подбирает расцветку
export const AboutSection = ({ profile, title }: { profile: Profile; title?: string }) => (
  <SoftSection title={title}>
    <NameForm profile={profile} />
    <GenderField profile={profile} />
  </SoftSection>
)
