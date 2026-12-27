import { Controller, useFormContext, useWatch } from 'react-hook-form'

import { type ComponentProps, type ReactNode, useState } from 'react'

import { type Equipment, EQUIPMENT_LABEL, type ExerciseFormInput, useJoints, useMuscles } from '@sportbot/api/entities/catalog'
import { type Measure, MEASURE_LABEL } from '@sportbot/api/lib/measure'
import { WEIGHT_MODE_ABOUT, WEIGHT_MODE_LABEL, type WeightMode, weightModeFor } from '@sportbot/api/lib/weight-mode'
import { ErrorText } from '@/shared/ui/kit/ErrorText'
import { MultiChoice } from '@/shared/ui/kit/MultiChoice'
import { SheetSection } from '@/shared/ui/kit/SheetSection'
import { SoftFieldBox, SoftInput, SoftTextarea } from '@/shared/ui/kit/SoftField'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'
import { Text } from '@/shared/ui/kit/Typography'

import { FieldSection } from './FieldSection'
import { ImageField } from './ImageField'
import { MuscleRoles } from './MuscleRoles'
import { TextListField } from './TextListField'

const EQUIPMENT = (Object.keys(EQUIPMENT_LABEL) as Equipment[]).map(value => ({ value, label: EQUIPMENT_LABEL[value] }))
const MEASURES = (Object.keys(MEASURE_LABEL) as Measure[]).map(value => ({ value, label: MEASURE_LABEL[value] }))
const WEIGHT_MODES = (Object.keys(WEIGHT_MODE_LABEL) as WeightMode[]).map(value => ({ value, label: WEIGHT_MODE_LABEL[value] }))

type ExerciseFieldsProps = {
  /** Новая запись: счёт веса подставляем по инвентарю, пока его не выбрали. При правке он уже задан */
  isNew?: boolean
  initialImageUrl: string | null
  upload: ComponentProps<typeof ImageField>['upload']
  /** Под названием: при создании — «Возможно, ты искал…». Получает введённое название */
  afterName?: (name: string) => ReactNode
  /** Фото финишного положения — только у админа: initialUrl текущего фото */
  endImage?: { initialUrl: string | null }
}

// Поля упражнения (business-tz, 5.2) — общие для создания, правки от пользователя и формы админа.
// Форма и её схема — снаружи, поля берут её из FormProvider
export const ExerciseFields = ({ isNew, initialImageUrl, upload, afterName, endImage }: ExerciseFieldsProps) => {
  const [modePicked, setModePicked] = useState(false)
  const muscles = useMuscles()
  const joints = useJoints()
  const {
    control,
    register,
    setValue,
    formState: { errors },
  } = useFormContext<ExerciseFormInput>()
  const [primary, secondary, name, measure, weightMode] = useWatch({
    control,
    name: ['primary', 'secondary', 'name', 'measure', 'weightMode'],
  })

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

      <FieldSection title='Инвентарь'>
        <Controller
          control={control}
          name='equipment'
          render={({ field }) => (
            <SoftTabs<Equipment | ''>
              ariaLabel='Инвентарь'
              size='sm'
              stretch
              options={EQUIPMENT}
              // У записи инвентаря может не быть — тогда ни одна вкладка не выбрана
              value={field.value ?? ''}
              onValueChange={v => {
                field.onChange(v || null)
                if (isNew && !modePicked) setValue('weightMode', weightModeFor(v))
              }}
            />
          )}
        />
      </FieldSection>

      <FieldSection
        title='Чем меряется'
        hint='Секунды — для удержаний вроде планки, минуты — для кардио: дорожка, велотренажёр, скакалка. Без веса.'
      >
        <Controller
          control={control}
          name='measure'
          render={({ field }) => (
            <SoftTabs
              ariaLabel='Чем меряется'
              options={MEASURES}
              value={field.value}
              onValueChange={field.onChange}
              stretch
            />
          )}
        />
      </FieldSection>

      {measure === 'REPS' && (
        <FieldSection title='Как считать вес'>
          <Controller
            control={control}
            name='weightMode'
            render={({ field }) => (
              <SoftTabs
                ariaLabel='Как считать вес'
                options={WEIGHT_MODES}
                value={field.value}
                onValueChange={v => {
                  setModePicked(true)
                  field.onChange(v)
                }}
                stretch
              />
            )}
          />
          <Text
            size='sm'
            className='text-sb-ink/55 px-1'
          >
            {WEIGHT_MODE_ABOUT[weightMode]}
          </Text>
        </FieldSection>
      )}

      <FieldSection
        title='Мышцы'
        hint='Нажимай по кругу: 1 нажатие — основная (делает главную работу), 2 — помогает, 3 — не участвует.'
      >
        <MuscleRoles
          muscles={muscles.data ?? []}
          primary={primary}
          secondary={secondary}
          onChange={next => {
            setValue('primary', next.primary, { shouldDirty: true, shouldValidate: true })
            setValue('secondary', next.secondary, { shouldDirty: true })
          }}
        />
        <ErrorText errors={errors.primary} />
      </FieldSection>

      <FieldSection
        title='Суставы под нагрузкой'
        hint='Можно пропустить. У кого в профиле ограничение на отмеченный сустав, тот увидит предупреждение на этом упражнении.'
      >
        <Controller
          control={control}
          name='jointIds'
          render={({ field }) => (
            <MultiChoice
              aria-label='Суставы под нагрузкой'
              columns={2}
              options={(joints.data ?? []).map(j => ({ value: j.id, label: j.name }))}
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
      </FieldSection>

      <FieldSection title='Техника'>
        <SoftFieldBox
          label='Описание'
          error={errors.technique?.message}
        >
          <SoftTextarea
            placeholder='Исходное положение и на что обратить внимание'
            {...register('technique')}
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
        <SoftFieldBox
          label='Ссылка на видео'
          error={errors.videoUrl?.message}
        >
          <SoftInput
            type='url'
            inputMode='url'
            placeholder='https://'
            {...register('videoUrl')}
          />
        </SoftFieldBox>
      </FieldSection>
    </>
  )
}
