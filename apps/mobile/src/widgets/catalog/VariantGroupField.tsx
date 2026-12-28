import { View } from 'react-native';
import { Controller, useFormContext } from 'react-hook-form';

import { useAdminVariantGroups } from '@sportbot/api/entities/admin';
import type { ExerciseFormInput } from '@sportbot/api/entities/catalog';

import { Chip } from '@/shared/ui/kit/Chip';
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField';

import { FieldSection } from './FieldSection';

// Только для админки: группу выбирают из заведённых или называют новую
export const VariantGroupField = () => {
  const groups = useAdminVariantGroups();
  const {
    control,
    formState: { errors },
  } = useFormContext<ExerciseFormInput>();

  return (
    <FieldSection
      title="Варианты"
      hint="Одно движение с разными хватами или углами: дай упражнениям одну группу, и в карточках появятся ссылки друг на друга. Статистика у каждого своя."
    >
      <Controller
        control={control}
        name="variantGroup"
        render={({ field }) => (
          <>
            <SoftFieldBox label="Группа" error={errors.variantGroup?.message}>
              <SoftInput
                placeholder="Например: тяга верхнего блока"
                autoCapitalize="none"
                value={field.value ?? ''}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
              />
            </SoftFieldBox>
            {groups.data?.length ? (
              <View accessibilityLabel="Группы вариантов" className="flex-row flex-wrap gap-2">
                {groups.data.map((g) => (
                  <Chip
                    key={g.name}
                    selected={field.value === g.name}
                    onPress={() => field.onChange(field.value === g.name ? '' : g.name)}
                  >
                    {`${g.name} · ${g.count}`}
                  </Chip>
                ))}
              </View>
            ) : null}
          </>
        )}
      />
    </FieldSection>
  );
};
