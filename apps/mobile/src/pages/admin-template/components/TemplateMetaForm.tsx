import { View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  templateMetaSchema,
  type TemplateMetaValues,
  useProgramTagGroups,
  useUpdateTemplate,
} from '@sportbot/api/entities/admin';
import type { Program } from '@sportbot/api/entities/program';

import { applyFieldErrors } from '@/shared/lib/form';
import { MultiChoice } from '@/shared/ui/kit/MultiChoice';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftFieldBox, SoftInput, SoftLabel, SoftTextarea } from '@/shared/ui/kit/SoftField';

// Название, описание и теги — то, что пользователь видит в каталоге перед «Взять»
export const TemplateMetaForm = ({ template }: { template: Program }) => {
  const update = useUpdateTemplate();
  const groups = useProgramTagGroups();
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<TemplateMetaValues>({
    resolver: zodResolver(templateMetaSchema),
    values: {
      name: template.name,
      description: template.description ?? '',
      tagIds: template.tags.map((t) => t.id),
    },
  });

  const submit = handleSubmit((values) =>
    update.mutateAsync({ id: template.id, ...values }).catch((error) => applyFieldErrors(error, setError)),
  );

  return (
    <View className="gap-4">
      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <SoftFieldBox label="Название шаблона" error={errors.name?.message}>
            <SoftInput value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} />
          </SoftFieldBox>
        )}
      />
      <Controller
        control={control}
        name="description"
        render={({ field }) => (
          <SoftFieldBox label="Описание" error={errors.description?.message}>
            <SoftTextarea
              placeholder="Кому подходит и как устроена неделя"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
            />
          </SoftFieldBox>
        )}
      />
      {groups.data?.map((g) =>
        g.tags.length ? (
          <View key={g.id} className="gap-2">
            <SoftLabel>{g.name}</SoftLabel>
            <Controller
              control={control}
              name="tagIds"
              render={({ field }) => {
                // Каждая группа правит только свои теги, теги других групп остаются как были
                const own = new Set(g.tags.map((t) => t.id));
                return (
                  <MultiChoice
                    accessibilityLabel={g.name}
                    options={g.tags.map((t) => ({ value: t.id, label: t.name }))}
                    value={field.value.filter((id) => own.has(id))}
                    onChange={(v) => field.onChange([...field.value.filter((id) => !own.has(id)), ...v])}
                  />
                );
              }}
            />
          </View>
        ) : null,
      )}
      {isDirty ? (
        <SoftButton variant="primary" size="lg" loading={update.isPending} onPress={() => void submit()}>
          Сохранить
        </SoftButton>
      ) : null}
    </View>
  );
};
