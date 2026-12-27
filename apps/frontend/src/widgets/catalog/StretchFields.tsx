import { Controller, useFormContext, useWatch } from 'react-hook-form'

import type { ComponentProps, ReactNode } from 'react'

import { type StretchFormInput, useMuscles } from '@sportbot/api/entities/catalog'
import { ErrorText } from '@/shared/ui/kit/ErrorText'
import { MultiChoice } from '@/shared/ui/kit/MultiChoice'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SheetSection } from '@/shared/ui/kit/SheetSection'
import { SoftFieldBox, SoftInput, SoftTextarea } from '@/shared/ui/kit/SoftField'
import { SoftSwitch } from '@/shared/ui/kit/SoftSwitch'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'
import { Text } from '@/shared/ui/kit/Typography'

import { FieldSection } from './FieldSection'
import { ImageField } from './ImageField'
import { TextListField } from './TextListField'

type StretchFieldsProps = {
  initialImageUrl: string | null
  upload: ComponentProps<typeof ImageField>['upload']
  /** Тип «заминка / разминка» — только у админа: пользователю он ничего не меняет */
  showKind?: boolean
  /** Под названием: при создании — «Возможно, ты искал…». Получает введённое название */
  afterName?: (name: string) => ReactNode
  /** Фото финишного положения — только у админа: initialUrl текущего фото */
  endImage?: { initialUrl: string | null }
}

// Поля растяжки (business-tz, 5.3) — общие для создания, правки от пользователя и формы админа.
// Форма и её схема — снаружи, поля берут её из FormProvider
export const StretchFields = ({ initialImageUrl, upload, showKind, afterName, endImage }: StretchFieldsProps) => {
  const muscles = useMuscles()
  const {
    control,
    register,
    setValue,
    formState: { errors },
  } = useFormContext<StretchFormInput>()
  const name = useWatch({ control, name: 'name' })

  return (
    <>
      <SheetSection>
        <SoftFieldBox
          label='Название'
          error={errors.name?.message}
        >
          <SoftInput {...register('name')} />
        </SoftFieldBox>
      </SheetSection>
      {afterName?.(name)}

      <FieldSection title='Картинка'>
        <ImageField
          initialUrl={initialImageUrl}
          alt={name}
          upload={upload}
          onUploaded={path => setValue('imagePath', path, { shouldDirty: true })}
        />
      </FieldSection>

      {endImage && (
        <FieldSection
          title='Фото финиша'
          hint='можно пропустить'
        >
          <ImageField
            initialUrl={endImage.initialUrl}
            alt={`${name}: финиш`}
            upload={upload}
            onUploaded={path => setValue('imageEndPath', path, { shouldDirty: true })}
          />
        </FieldSection>
      )}

      <FieldSection
        title='Какие мышцы тянет'
        hint='Хотя бы одна. По ним бот подбирает растяжку в заминку после тренировки.'
      >
        <Controller
          control={control}
          name='muscles'
          render={({ field }) => (
            <MultiChoice
              aria-label='Какие мышцы тянет'
              columns={2}
              options={(muscles.data ?? []).map(m => ({ value: m.id, label: m.name }))}
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
        <ErrorText errors={errors.muscles} />
      </FieldSection>

      <FieldSection title='Удержание'>
        <SoftFieldBox
          label='Время, секунд'
          hint='От 5 до 300 секунд.'
          error={errors.holdSeconds?.message}
        >
          <SoftInput
            inputMode='numeric'
            {...register('holdSeconds')}
          />
        </SoftFieldBox>
        <RowGroup>
          <Row
            title='На каждую сторону'
            meta='Время удваивается'
            htmlFor='stretch-per-side'
            trail={
              <Controller
                control={control}
                name='perSide'
                render={({ field }) => (
                  <SoftSwitch
                    id='stretch-per-side'
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
            }
          />
        </RowGroup>
        {showKind && (
          <div className='flex flex-col gap-2'>
            <Text
              size='sm'
              className='px-1 font-medium'
            >
              Тип движения
            </Text>
            <Controller
              control={control}
              name='kind'
              render={({ field }) => (
                <SoftTabs
                  ariaLabel='Тип движения'
                  options={[
                    { value: 'COOLDOWN', label: 'Заминка' },
                    { value: 'WARMUP', label: 'Разминка' },
                  ]}
                  value={field.value}
                  onValueChange={field.onChange}
                  stretch
                />
              )}
            />
          </div>
        )}
      </FieldSection>

      <FieldSection title='Как делать'>
        <SoftFieldBox
          label='Описание'
          error={errors.howTo?.message}
        >
          <SoftTextarea
            placeholder='Исходное положение и что должно тянуть'
            {...register('howTo')}
          />
        </SoftFieldBox>
        <TextListField
          name='steps'
          label='Шаги'
          placeholder='Одно действие'
          addLabel='Добавить шаг'
        />
        <TextListField
          name='mistakes'
          label='Ошибки'
          placeholder='Ошибка — как исправить'
          addLabel='Добавить ошибку'
        />
      </FieldSection>
    </>
  )
}
