import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Controller, useFormContext, useWatch } from 'react-hook-form';

import { type StretchFormInput } from '@sportbot/api/entities/catalog';
import { useMuscles } from '@/shared/local/entities/catalog';

import { ErrorText } from '@/shared/ui/kit/ErrorText';
import { MultiChoice } from '@/shared/ui/kit/MultiChoice';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftFieldBox, SoftInput, SoftTextarea } from '@/shared/ui/kit/SoftField';
import { SoftSwitch } from '@/shared/ui/kit/SoftSwitch';
import { SoftTabs } from '@/shared/ui/kit/SoftTabs';

import { FieldSection } from './FieldSection';
import { ImageField, type ImageUpload } from './ImageField';
import { TextListField } from './TextListField';

const KINDS = [
  { value: 'COOLDOWN', label: 'Заминка' },
  { value: 'WARMUP', label: 'Разминка' },
] as const;

type StretchFieldsProps = {
  /** Под названием: при создании — «Возможно, ты искал…». Получает введённое название */
  afterName?: (name: string) => ReactNode;
  /** Тип «заминка / разминка» — только у админа: пользователю он ничего не меняет */
  showKind?: boolean;
  /** Картинки записи — только у админа. end — фото финишного положения, его нет у новой записи */
  images?: { upload: ImageUpload; initialUrl: string | null; end?: { initialUrl: string | null } };
};

// Поля растяжки (business-tz, 5.3) — порт widgets/catalog/StretchFields.tsx: общие для создания и правки.
// Форма и её схема — снаружи, поля берут её из FormProvider.
// Картинки и тип «заминка / разминка» — поля админа (images, showKind)
export const StretchFields = ({ afterName, showKind, images }: StretchFieldsProps) => {
  const muscles = useMuscles();
  const {
    control,
    setValue,
    formState: { errors },
  } = useFormContext<StretchFormInput>();
  const name = useWatch({ control, name: 'name' });

  return (
    <View className="gap-4">
      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <SoftFieldBox label="Название" error={errors.name?.message}>
            <SoftInput value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} />
          </SoftFieldBox>
        )}
      />
      {afterName?.(name)}

      {images ? (
        <FieldSection title="Картинка">
          <ImageField
            initialUrl={images.initialUrl}
            alt={name}
            upload={images.upload}
            onUploaded={(path) => setValue('imagePath', path, { shouldDirty: true })}
          />
        </FieldSection>
      ) : null}
      {images?.end ? (
        <FieldSection title="Фото финиша" hint="можно пропустить">
          <ImageField
            initialUrl={images.end.initialUrl}
            alt={`${name}: финиш`}
            upload={images.upload}
            onUploaded={(path) => setValue('imageEndPath', path, { shouldDirty: true })}
          />
        </FieldSection>
      ) : null}

      <FieldSection
        title="Какие мышцы тянет"
        hint="Хотя бы одна. По ним бот подбирает растяжку в заминку после тренировки."
      >
        <Controller
          control={control}
          name="muscles"
          render={({ field }) => (
            <MultiChoice
              accessibilityLabel="Какие мышцы тянет"
              columns={2}
              options={(muscles.data ?? []).map((m) => ({ value: m.id, label: m.name }))}
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
        <ErrorText errors={errors.muscles} />
      </FieldSection>

      <FieldSection title="Удержание">
        <Controller
          control={control}
          name="holdSeconds"
          render={({ field }) => (
            <SoftFieldBox label="Время, секунд" hint="От 5 до 300 секунд." error={errors.holdSeconds?.message}>
              <SoftInput keyboardType="number-pad" value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} />
            </SoftFieldBox>
          )}
        />
        <RowGroup>
          <Controller
            control={control}
            name="perSide"
            render={({ field }) => (
              <Row
                title="На каждую сторону"
                meta="Время удваивается"
                onPress={() => field.onChange(!field.value)}
                trail={
                  <SoftSwitch accessibilityLabel="На каждую сторону" checked={field.value} onCheckedChange={field.onChange} />
                }
              />
            )}
          />
        </RowGroup>
        {showKind ? (
          <Controller
            control={control}
            name="kind"
            render={({ field }) => (
              <SoftTabs
                ariaLabel="Тип движения"
                options={KINDS}
                value={field.value}
                onValueChange={field.onChange}
                stretch
              />
            )}
          />
        ) : null}
      </FieldSection>

      <FieldSection title="Как делать">
        <Controller
          control={control}
          name="howTo"
          render={({ field }) => (
            <SoftFieldBox label="Описание" error={errors.howTo?.message}>
              <SoftTextarea
                placeholder="Исходное положение и что должно тянуть"
                value={field.value ?? ''}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
              />
            </SoftFieldBox>
          )}
        />
        <TextListField name="steps" label="Шаги" placeholder="Одно действие" addLabel="Добавить шаг" />
        <TextListField name="mistakes" label="Ошибки" placeholder="Ошибка — как исправить" addLabel="Добавить ошибку" />
      </FieldSection>
    </View>
  );
};
