import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import {
  type AdminProgramTagGroup,
  programTagGroupSchema,
  type ProgramTagGroupValues,
  useCreateProgramTagGroup,
  useUpdateProgramTagGroup,
} from '@sportbot/api/entities/admin'
import { applyFieldErrors } from '@/shared/lib/form'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField'

// Создание и правка группы одной формой
export const TagGroupForm = ({ group, onDone }: { group?: AdminProgramTagGroup; onDone: () => void }) => {
  const create = useCreateProgramTagGroup()
  const update = useUpdateProgramTagGroup()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ProgramTagGroupValues>({
    resolver: zodResolver(programTagGroupSchema),
    defaultValues: { code: group?.code ?? '', name: group?.name ?? '' },
  })
  const pending = create.isPending || update.isPending

  return (
    <form
      className='px-gutter flex flex-col gap-3 pb-6'
      onSubmit={handleSubmit(values =>
        (group ? update.mutateAsync({ id: group.id, ...values }) : create.mutateAsync(values))
          .then(onDone)
          .catch(error => applyFieldErrors(error, setError)),
      )}
    >
      <SoftFieldBox
        label='Название группы'
        error={errors.name?.message}
      >
        <SoftInput
          placeholder='Например, «Где занимаешься»'
          {...register('name')}
        />
      </SoftFieldBox>
      <SoftFieldBox
        label='Код для ссылки и импорта'
        error={errors.code?.message}
      >
        <SoftInput
          placeholder='place'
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
        {group ? 'Сохранить' : 'Добавить'}
      </SoftButton>
    </form>
  )
}
