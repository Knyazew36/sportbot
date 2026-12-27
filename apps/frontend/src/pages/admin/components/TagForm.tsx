import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'

import {
  type AdminProgramTag,
  type AdminProgramTagGroup,
  programTagSchema,
  type ProgramTagValues,
  useCreateProgramTag,
  useUpdateProgramTag,
} from '@sportbot/api/entities/admin'
import { applyFieldErrors } from '@/shared/lib/form'
import { ErrorText } from '@/shared/ui/kit/ErrorText'
import { SelectField } from '@/shared/ui/kit/SelectField'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftFieldBox, SoftInput, SoftLabel } from '@/shared/ui/kit/SoftField'

// Создание и правка тега одной формой: у правки есть tag, у создания нет
export const TagForm = ({
  tag,
  groups,
  onDone,
}: {
  tag?: AdminProgramTag
  groups: AdminProgramTagGroup[]
  onDone: () => void
}) => {
  const create = useCreateProgramTag()
  const update = useUpdateProgramTag()
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ProgramTagValues>({
    resolver: zodResolver(programTagSchema),
    defaultValues: { code: tag?.code ?? '', name: tag?.name ?? '', groupId: tag?.groupId ?? groups[0]?.id },
  })
  const pending = create.isPending || update.isPending

  return (
    <form
      className='px-gutter flex flex-col gap-3 pb-6'
      onSubmit={handleSubmit(values =>
        (tag ? update.mutateAsync({ id: tag.id, ...values }) : create.mutateAsync(values))
          .then(onDone)
          .catch(error => applyFieldErrors(error, setError)),
      )}
    >
      <SoftFieldBox
        label='Название чипа'
        error={errors.name?.message}
      >
        <SoftInput
          placeholder='Например, «Дом»'
          {...register('name')}
        />
      </SoftFieldBox>
      <div className='flex flex-col gap-2'>
        <SoftLabel>Группа</SoftLabel>
        <Controller
          control={control}
          name='groupId'
          render={({ field }) => (
            <SelectField
              ariaLabel='Группа'
              options={groups.map(g => ({ value: String(g.id), label: g.name }))}
              value={field.value == null ? '' : String(field.value)}
              onValueChange={v => field.onChange(Number(v))}
            />
          )}
        />
        <ErrorText errors={errors.groupId} />
      </div>
      <SoftFieldBox
        label='Код для импорта'
        error={errors.code?.message}
      >
        <SoftInput
          placeholder='home'
          autoCapitalize='none'
          {...register('code')}
        />
      </SoftFieldBox>
      <SoftButton
        type='submit'
        variant='primary'
        size='lg'
        className='w-full'
        disabled={pending}
      >
        {tag ? 'Сохранить' : 'Добавить'}
      </SoftButton>
    </form>
  )
}
