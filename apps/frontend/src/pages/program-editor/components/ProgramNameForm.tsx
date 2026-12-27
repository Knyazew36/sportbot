import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import { type Program, programNameSchema, type ProgramNameValues, useRenameProgram } from '@sportbot/api/entities/program'
import { applyFieldErrors } from '@/shared/lib/form'
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField'

// Название программы: сохраняется, когда поле теряет фокус или нажали Enter
export const ProgramNameForm = ({ program }: { program: Program }) => {
  const rename = useRenameProgram()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ProgramNameValues>({
    resolver: zodResolver(programNameSchema),
    values: { name: program.name },
  })

  const save = handleSubmit(({ name }) => {
    if (name === program.name) return
    return rename.mutateAsync({ id: program.id, name }).catch(error => applyFieldErrors(error, setError))
  })

  return (
    <form onSubmit={save}>
      <SoftFieldBox
        label='Название программы'
        hint={program.publication === 'PUBLISHED' ? 'Новое название попадёт в каталог после проверки' : undefined}
        error={errors.name?.message}
      >
        <SoftInput
          placeholder='Например, «Сила. Сплит на 3 дня»'
          {...register('name', { onBlur: () => void save() })}
        />
      </SoftFieldBox>
    </form>
  )
}
