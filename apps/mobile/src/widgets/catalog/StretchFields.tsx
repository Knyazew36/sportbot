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

import { FieldSection } from './FieldSection';
import { TextListField } from './TextListField';

type StretchFieldsProps = {
  /** Под названием: при создании — «Возможно, ты искал…». Получает введённое название */
  afterName?: (name: string) => ReactNode;
};

// Поля растяжки (business-tz, 5.3) — порт widgets/catalog/StretchFields.tsx: общие для создания и правки.
// Форма и её схема — снаружи, поля берут её из FormProvider.
// Картинки нет, как в ExerciseFields: выбор фото с устройства — отдельная задача (expo-image-picker).
// Тип «заминка / разминка» и фото финиша — поля админа, админку в мобилку не переносим
export const StretchFields = ({ afterName }: StretchFieldsProps) => {
  const muscles = useMuscles();
  const {
    control,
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
