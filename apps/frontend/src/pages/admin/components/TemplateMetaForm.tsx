import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'

import {
  templateMetaSchema,
  type TemplateMetaValues,
  useProgramTagGroups,
  useUpdateTemplate,
} from '@sportbot/api/entities/admin'
import type { Program } from '@sportbot/api/entities/program'
import { applyFieldErrors } from '@/shared/lib/form'
import { MultiChoice } from '@/shared/ui/kit/MultiChoice'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftFieldBox, SoftInput, SoftLabel, SoftTextarea } from '@/shared/ui/kit/SoftField'

// Название, описание и теги — то, что пользователь видит в каталоге перед «Взять»
export const TemplateMetaForm = ({ template }: { template: Program }) => {
  const update = useUpdateTemplate()
  const groups = useProgramTagGroups()
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<TemplateMetaValues>({
    resolver: zodResolver(templateMetaSchema),
    values: {
      name: template.name,
      description: template.description ?? '',
      tagIds: template.tags.map(t => t.id),
    },
  })

  return (
    <form
      className='flex flex-col gap-4'
      onSubmit={handleSubmit(values =>
        update.mutateAsync({ id: template.id, ...values }).catch(error => applyFieldErrors(error, setError)),
      )}
    >
      <SoftFieldBox
        label='Название шаблона'
        error={errors.name?.message}
      >
        <SoftInput {...register('name')} />
      </SoftFieldBox>
      <SoftFieldBox
        label='Описание'
        error={errors.description?.message}
      >
        <SoftTextarea
          placeholder='Кому подходит и как устроена неделя'
          {...register('description')}
        />
      </SoftFieldBox>
      {groups.data?.map(g =>
        g.tags.length ? (
          <div
            key={g.id}
            className='flex flex-col gap-2'
          >
            <SoftLabel>{g.name}</SoftLabel>
            <Controller
              control={control}
              name='tagIds'
              render={({ field }) => {
                // Каждая группа правит только свои теги, теги других групп остаются как были
                const own = new Set(g.tags.map(t => t.id))
                return (
                  <MultiChoice
                    aria-label={g.name}
                    options={g.tags.map(t => ({ value: t.id, label: t.name }))}
                    value={field.value.filter(id => own.has(id))}
                    onChange={v => field.onChange([...field.value.filter(id => !own.has(id)), ...v])}
                  />
                )
              }}
            />
          </div>
        ) : null,
      )}
      {isDirty && (
        <SoftButton
          type='submit'
          variant='primary'
          size='lg'
          className='w-full'
          disabled={update.isPending}
        >
          Сохранить
        </SoftButton>
      )}
    </form>
  )
}
