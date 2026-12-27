import { PlusIcon, XIcon } from 'lucide-react'
import { useFieldArray, useFormContext } from 'react-hook-form'

import { TEXT_LIST_MAX, type TextListInput } from '@sportbot/api/entities/catalog'
import { ErrorText } from '@/shared/ui/kit/ErrorText'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftTextarea } from '@/shared/ui/kit/SoftField'
import { Poster, Text } from '@/shared/ui/kit/Typography'

type ListForm = { steps: TextListInput; mistakes: TextListInput }

type TextListFieldProps = {
  name: keyof ListForm
  label: string
  placeholder: string
  addLabel: string
}

// Шаги или ошибки записи: каждый пункт — отдельное поле, поэтому разбирать текст не нужно.
// Общий для упражнения и растяжки, у пользователя и у админа
export const TextListField = ({ name, label, placeholder, addLabel }: TextListFieldProps) => {
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<ListForm>()
  const { fields, append, remove } = useFieldArray({ control, name })
  const listErrors = errors[name]

  return (
    <div className='flex flex-col gap-2'>
      <Text
        size='sm'
        className='px-1 font-medium'
      >
        {label}
      </Text>
      {fields.length > 0 && (
        <ol className='flex flex-col gap-2'>
          {fields.map((field, i) => (
            <li
              key={field.id}
              className='grid grid-cols-[20px_1fr_auto] items-start gap-2'
            >
              <Poster
                as='span'
                size='sm'
                numeric
                className='text-sb-blue pt-4'
              >
                {i + 1}
              </Poster>
              <div className='flex min-w-0 flex-col gap-1'>
                <SoftTextarea
                  placeholder={placeholder}
                  aria-label={`${label}: пункт ${i + 1}`}
                  aria-invalid={!!listErrors?.[i]?.value}
                  className='[&_textarea]:min-h-13'
                  {...register(`${name}.${i}.value`)}
                />
                <ErrorText errors={listErrors?.[i]?.value} />
              </div>
              <SoftButton
                variant='tonal'
                size='icon-sm'
                className='mt-2'
                aria-label={`Убрать пункт ${i + 1}`}
                onClick={() => remove(i)}
              >
                <XIcon aria-hidden />
              </SoftButton>
            </li>
          ))}
        </ol>
      )}
      <ErrorText errors={listErrors?.root ?? listErrors} />
      <SoftButton
        variant='tonal'
        size='sm'
        className='self-start'
        disabled={fields.length >= TEXT_LIST_MAX}
        onClick={() => append({ value: '' })}
      >
        <PlusIcon aria-hidden />
        {addLabel}
      </SoftButton>
    </div>
  )
}
