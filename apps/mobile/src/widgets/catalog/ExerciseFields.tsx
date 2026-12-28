import { type ReactNode, useState } from 'react';
import { View } from 'react-native';
import { Controller, useFormContext, type UseFormSetValue, useWatch } from 'react-hook-form';

import { type Equipment, EQUIPMENT_LABEL, type ExerciseCreateInput, type ExerciseFormInput } from '@sportbot/api/entities/catalog';
import { useJoints, useMuscles } from '@/shared/local/entities/catalog';
import { type Measure, MEASURE_LABEL } from '@sportbot/api/lib/measure';
import { WEIGHT_MODE_ABOUT, WEIGHT_MODE_LABEL, type WeightMode, weightModeFor } from '@sportbot/api/lib/weight-mode';
import { Chip } from '@/shared/ui/kit/Chip';
import { ErrorText } from '@/shared/ui/kit/ErrorText';
import { MultiChoice } from '@/shared/ui/kit/MultiChoice';
import { SoftFieldBox, SoftInput, SoftTextarea } from '@/shared/ui/kit/SoftField';
import { SoftTabs } from '@/shared/ui/kit/SoftTabs';
import { Text } from '@/shared/ui/kit/Typography';

import { FieldSection } from './FieldSection';
import { ImageField, type ImageUpload } from './ImageField';
import { MuscleRoles } from './MuscleRoles';
import { TextListField } from './TextListField';
import { VariantGroupField } from './VariantGroupField';

const EQUIPMENT = (Object.keys(EQUIPMENT_LABEL) as Equipment[]).map((value) => ({ value, label: EQUIPMENT_LABEL[value] }));
const MEASURES = (Object.keys(MEASURE_LABEL) as Measure[]).map((value) => ({ value, label: MEASURE_LABEL[value] }));
const WEIGHT_MODES = (Object.keys(WEIGHT_MODE_LABEL) as WeightMode[]).map((value) => ({ value, label: WEIGHT_MODE_LABEL[value] }));

type ExerciseFieldsProps = {
  /** Новая запись: счёт веса подставляем по инвентарю, пока его не выбрали. При правке он уже задан */
  isNew?: boolean;
  /** Под названием: при создании — «Возможно, ты искал…». Получает введённое название */
  afterName?: (name: string) => ReactNode;
  /** Картинки записи — только у админа. end — фото финишного положения, его нет у новой записи */
  images?: { upload: ImageUpload; initialUrl: string | null; end?: { initialUrl: string | null } };
  /** Группа вариантов — только в форме записи у админа */
  withVariants?: boolean;
};

// Поля нового упражнения (business-tz, 5.2) — порт widgets/catalog/ExerciseFields.tsx.
// Форма и её схема — снаружи, поля берут её из FormProvider.
// Картинки — только из админки (images): в пользовательских формах мобилки их пока нет
export const ExerciseFields = ({ isNew, afterName, images, withVariants }: ExerciseFieldsProps) => {
  const [modePicked, setModePicked] = useState(false);
  const muscles = useMuscles();
  const joints = useJoints();
  const {
    control,
    setValue,
    formState: { errors },
  } = useFormContext<ExerciseCreateInput>();
  const [primary, secondary, name, measure, weightMode] = useWatch({
    control,
    name: ['primary', 'secondary', 'name', 'measure', 'weightMode'],
  });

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
            // Поле есть только в форме админа, а контекст типизирован общей формой новой записи
            onUploaded={(path) =>
              (setValue as unknown as UseFormSetValue<ExerciseFormInput>)('imageEndPath', path, { shouldDirty: true })
            }
          />
        </FieldSection>
      ) : null}

      <FieldSection title="Инвентарь">
        <Controller
          control={control}
          name="equipment"
          render={({ field }) => (
            // Чипы, а не вкладки: у записи инвентаря может не быть — повторный тап снимает выбор
            <View accessibilityLabel="Инвентарь" className="flex-row flex-wrap gap-2">
              {EQUIPMENT.map((o) => (
                <Chip
                  key={o.value}
                  selected={field.value === o.value}
                  onPress={() => {
                    const next = o.value === field.value ? null : o.value;
                    field.onChange(next);
                    if (isNew && !modePicked) setValue('weightMode', weightModeFor(next));
                  }}
                >
                  {o.label}
                </Chip>
              ))}
            </View>
          )}
        />
        {/* В форме админа инвентарь обязателен: снятый выбор должен объяснить, почему не сохраняется */}
        <ErrorText errors={errors.equipment} />
      </FieldSection>

      <FieldSection
        title="Чем меряется"
        hint="Секунды — для удержаний вроде планки, минуты — для кардио: дорожка, велотренажёр, скакалка. Без веса."
      >
        <Controller
          control={control}
          name="measure"
          render={({ field }) => (
            <SoftTabs ariaLabel="Чем меряется" options={MEASURES} value={field.value} onValueChange={field.onChange} stretch />
          )}
        />
      </FieldSection>

      {measure === 'REPS' ? (
        <FieldSection title="Как считать вес">
          <Controller
            control={control}
            name="weightMode"
            render={({ field }) => (
              <SoftTabs
                ariaLabel="Как считать вес"
                options={WEIGHT_MODES}
                value={field.value}
                onValueChange={(v) => {
                  setModePicked(true);
                  field.onChange(v);
                }}
                stretch
              />
            )}
          />
          <Text size="sm" className="px-1 text-sb-ink/55">
            {WEIGHT_MODE_ABOUT[weightMode]}
          </Text>
        </FieldSection>
      ) : null}

      <FieldSection
        title="Мышцы"
        hint="Нажимай по кругу: 1 нажатие — основная (делает главную работу), 2 — помогает, 3 — не участвует."
      >
        <MuscleRoles
          muscles={muscles.data ?? []}
          primary={primary}
          secondary={secondary}
          onChange={(next) => {
            setValue('primary', next.primary, { shouldDirty: true, shouldValidate: true });
            setValue('secondary', next.secondary, { shouldDirty: true });
          }}
        />
        <ErrorText errors={errors.primary} />
      </FieldSection>

      <FieldSection
        title="Суставы под нагрузкой"
        hint="Можно пропустить. У кого в профиле ограничение на отмеченный сустав, тот увидит предупреждение на этом упражнении."
      >
        <Controller
          control={control}
          name="jointIds"
          render={({ field }) => (
            <MultiChoice
              accessibilityLabel="Суставы под нагрузкой"
              columns={2}
              options={(joints.data ?? []).map((j) => ({ value: j.id, label: j.name }))}
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
      </FieldSection>

      {withVariants ? <VariantGroupField /> : null}

      <FieldSection title="Техника">
        <Controller
          control={control}
          name="technique"
          render={({ field }) => (
            <SoftFieldBox label="Описание" error={errors.technique?.message}>
              <SoftTextarea
                placeholder="Исходное положение и на что обратить внимание"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
              />
            </SoftFieldBox>
          )}
        />
        <TextListField name="steps" label="Шаги" placeholder="Одно действие" addLabel="Добавить шаг" />
        <TextListField name="mistakes" label="Ошибки" placeholder="Ошибка — как исправить" addLabel="Добавить ошибку" />
        <Controller
          control={control}
          name="videoUrl"
          render={({ field }) => (
            <SoftFieldBox label="Ссылка на видео" error={errors.videoUrl?.message}>
              <SoftInput
                placeholder="https://"
                keyboardType="url"
                autoCapitalize="none"
                autoCorrect={false}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
              />
            </SoftFieldBox>
          )}
        />
      </FieldSection>
    </View>
  );
};
