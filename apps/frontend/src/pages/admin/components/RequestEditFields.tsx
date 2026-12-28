import { type Control, Controller, type FieldErrors, type UseFormRegister, type UseFormSetValue } from 'react-hook-form'

import { type AdminRequest, type ModerationValues, useUploadCatalogImage } from '@sportbot/api/entities/admin'
import { useJoints } from '@sportbot/api/entities/catalog'
import { WEIGHT_MODE_ABOUT } from '@sportbot/api/lib/weight-mode'
import { Chip } from '@/shared/ui/kit/Chip'
import { MultiChoice } from '@/shared/ui/kit/MultiChoice'
import { SoftFieldBox, SoftTextarea } from '@/shared/ui/kit/SoftField'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'
import { Text } from '@/shared/ui/kit/Typography'
import { ImageField } from '@/widgets/catalog/ImageField'

import { EQUIPMENT, WEIGHT_MODES } from '../lib/moderation'

type RequestEditFieldsProps = {
  request: AdminRequest
  control: Control<ModerationValues>
  register: UseFormRegister<ModerationValues>
  setValue: UseFormSetValue<ModerationValues>
  errors: FieldErrors<ModerationValues>
}

// Исход «С правками»: название, картинка, инвентарь, вес, суставы и описание — с ними запись попадёт в справочник
export const RequestEditFields = ({ request, control, register, setValue, errors }: RequestEditFieldsProps) => {
  const joints = useJoints()
  const upload = useUploadCatalogImage()

  return (
    <>
      <SoftSection title='Название'>
        <SoftFieldBox
          label='Название в справочнике'
          error={errors.name?.message}
        >
          <SoftTextarea
            {...register('name')}
            className='min-h-14'
          />
        </SoftFieldBox>
      </SoftSection>
      <SoftSection title='Картинка'>
        <ImageField
          initialUrl={null}
          alt={request.entry?.name ?? ''}
          upload={upload}
          onUploaded={path => setValue('imagePath', path)}
        />
      </SoftSection>
      {request.kind === 'exercise' && (
        <>
          <SoftSection title='Инвентарь'>
            <Controller
              control={control}
              name='equipment'
              render={({ field }) => (
                <div className='flex flex-wrap gap-2'>
                  {EQUIPMENT.map(e => (
                    <Chip
                      key={e.value}
                      selected={(field.value ?? 'BARBELL') === e.value}
                      onClick={() => field.onChange(e.value)}
                    >
                      {e.label}
                    </Chip>
                  ))}
                </div>
              )}
            />
          </SoftSection>
          <SoftSection title='Как считать вес'>
            <Controller
              control={control}
              name='weightMode'
              render={({ field }) => (
                <>
                  <SoftTabs
                    ariaLabel='Как считать вес'
                    options={WEIGHT_MODES}
                    value={field.value ?? ''}
                    onValueChange={v => field.onChange(v || null)}
                    stretch
                  />
                  <Text
                    size='sm'
                    className='text-sb-ink/55 px-2'
                  >
                    {field.value
                      ? WEIGHT_MODE_ABOUT[field.value]
                      : 'Как считать вес. Не выберешь — останется как у автора.'}
                  </Text>
                </>
              )}
            />
          </SoftSection>
          <SoftSection
            title='Суставы под нагрузкой'
            aside='для ограничений'
          >
            <Controller
              control={control}
              name='jointIds'
              render={({ field }) => (
                <MultiChoice
                  aria-label='Суставы под нагрузкой'
                  options={(joints.data ?? []).map(j => ({ value: j.id, label: j.name }))}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </SoftSection>
        </>
      )}
      <SoftSection title='Описание'>
        <SoftFieldBox
          label={request.kind === 'exercise' ? 'Техника' : 'Как делать'}
          error={errors.text?.message}
        >
          <SoftTextarea {...register('text')} />
        </SoftFieldBox>
      </SoftSection>
    </>
  )
}
