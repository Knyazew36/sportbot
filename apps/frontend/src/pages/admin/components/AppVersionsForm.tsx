import { zodResolver } from '@hookform/resolvers/zod'
import { CheckIcon } from 'lucide-react'
import { useForm } from 'react-hook-form'

import { type AppVersionsValues, appVersionsSchema, useUpdateAppSettings } from '@sportbot/api/entities/app-settings'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField'
import { SoftSection } from '@/shared/ui/kit/SoftSection'

// Баннер и блокировка старых версий сборки из RuStore; пустое поле выключает
export const AppVersionsForm = ({ values }: { values: AppVersionsValues }) => {
  const update = useUpdateAppSettings()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AppVersionsValues>({ resolver: zodResolver(appVersionsSchema), values })

  return (
    <SoftSection title='Обновление приложения'>
      <form
        className='px-gutter flex flex-col gap-4'
        onSubmit={handleSubmit(v => update.mutate(v))}
      >
        <SoftFieldBox
          label='Последняя версия в RuStore'
          hint='Кто старше — увидит баннер «Обновить»'
          error={errors.latestVersion?.message}
        >
          <SoftInput
            placeholder='1.0.6'
            inputMode='decimal'
            {...register('latestVersion')}
          />
        </SoftFieldBox>
        <SoftFieldBox
          label='Минимальная версия'
          hint='Кто старше — не сможет пользоваться без обновления'
          error={errors.minVersion?.message}
        >
          <SoftInput
            placeholder='1.0.0'
            inputMode='decimal'
            {...register('minVersion')}
          />
        </SoftFieldBox>
        <KeyButton
          type='submit'
          icon={CheckIcon}
          disabled={update.isPending}
        >
          Сохранить
        </KeyButton>
      </form>
    </SoftSection>
  )
}
