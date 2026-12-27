import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'

import { templateMetaSchema, type TemplateMetaValues, useCreateTemplate } from '@sportbot/api/entities/admin'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { applyFieldErrors } from '@/shared/lib/form'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField'

// Новый шаблон: название сразу, состав — уже в редакторе
export const NewTemplateForm = () => {
  const create = useCreateTemplate()
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<TemplateMetaValues>({
    resolver: zodResolver(templateMetaSchema),
    defaultValues: { name: '', description: '', tagIds: [] },
  })

  return (
    <form
      className='px-gutter flex flex-col gap-3 pb-6'
      onSubmit={handleSubmit(values =>
        create
          .mutateAsync({ name: values.name, description: values.description || undefined })
          .then(t => navigate(buildPath(ROUTES.ADMIN_TEMPLATE, { templateId: t.id })))
          .catch(error => applyFieldErrors(error, setError)),
      )}
    >
      <SoftFieldBox
        label='Название шаблона'
        error={errors.name?.message}
      >
        <SoftInput
          placeholder='Например, «Новичок. Фулбади»'
          {...register('name')}
        />
      </SoftFieldBox>
      <SoftButton
        type='submit'
        variant='primary'
        size='lg'
        className='w-full'
        disabled={create.isPending}
      >
        Создать и собрать
      </SoftButton>
    </form>
  )
}
