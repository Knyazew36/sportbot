import { Controller, useForm, useWatch } from 'react-hook-form'

import { useApproveProgramTag, useRejectProgramTag, useReplaceProgramTag } from '@sportbot/api/entities/admin'
import type { ProgramTag, ProgramTagGroup } from '@sportbot/api/entities/program'
import { SelectField } from '@/shared/ui/kit/SelectField'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text } from '@/shared/ui/kit/Typography'

type PendingTagRowProps = {
  tag: ProgramTag
  /** Группа тега: из её тегов справочника выбирают замену */
  group: ProgramTagGroup | undefined
}

// Свой тег автора: в справочник, заменить на тег той же группы (дубль «Зал»/«зал») или отклонить
export const PendingTagRow = ({ tag, group }: PendingTagRowProps) => {
  const approve = useApproveProgramTag()
  const replace = useReplaceProgramTag()
  const reject = useRejectProgramTag()
  const busy = approve.isPending || replace.isPending || reject.isPending
  const options = (group?.tags ?? []).map(t => ({ value: String(t.id), label: t.name }))
  const { control, handleSubmit } = useForm<{ targetId: string }>({ defaultValues: { targetId: '' } })
  const targetId = useWatch({ control, name: 'targetId' })

  return (
    <Tile className='flex flex-col gap-3'>
      <div className='flex flex-col gap-1'>
        <Text
          size='xs'
          className='text-sb-ink/55'
        >
          {group?.name ?? 'Группа'}
        </Text>
        <Text
          size='lg'
          className='font-medium wrap-break-word'
        >
          {tag.name}
        </Text>
      </div>
      <div className='grid grid-cols-2 gap-2'>
        <SoftButton
          variant='primary'
          disabled={busy}
          onClick={() => approve.mutate(tag.id)}
        >
          В справочник
        </SoftButton>
        <SoftButton
          variant='tonal'
          disabled={busy}
          onClick={() => reject.mutate(tag.id)}
        >
          Отклонить
        </SoftButton>
      </div>
      {options.length > 0 && (
        <div className='grid grid-cols-[1fr_auto] gap-2'>
          <Controller
            control={control}
            name='targetId'
            render={({ field }) => (
              <SelectField
                options={[{ value: '', label: 'Заменить на…' }, ...options]}
                value={field.value}
                onValueChange={field.onChange}
                ariaLabel={`Заменить тег «${tag.name}»`}
              />
            )}
          />
          <SoftButton
            variant='tonal'
            disabled={busy || !targetId}
            onClick={handleSubmit(({ targetId }) => replace.mutate({ tagId: tag.id, targetId: Number(targetId) }))}
          >
            Заменить
          </SoftButton>
        </div>
      )}
    </Tile>
  )
}
