import { View } from 'react-native';
import { router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { templateMetaSchema, type TemplateMetaValues, useCreateTemplate } from '@sportbot/api/entities/admin';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { applyFieldErrors } from '@/shared/lib/form';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField';

// Новый шаблон: название сразу, состав — уже в редакторе
export const NewTemplateForm = ({ onDone }: { onDone: () => void }) => {
  const create = useCreateTemplate();
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<TemplateMetaValues>({
    resolver: zodResolver(templateMetaSchema),
    defaultValues: { name: '', description: '', tagIds: [] },
  });

  const submit = handleSubmit((values) =>
    create
      .mutateAsync({ name: values.name, description: values.description || undefined })
      .then((t) => {
        // Шторка рисуется поверх всего стека — сперва закрываем
        onDone();
        router.push(routeHref(ROUTES.ADMIN_TEMPLATE, { templateId: t.id }));
      })
      .catch((error) => applyFieldErrors(error, setError)),
  );

  return (
    <View className="gap-3">
      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <SoftFieldBox label="Название шаблона" error={errors.name?.message}>
            <SoftInput
              placeholder="Например, «Новичок. Фулбади»"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
            />
          </SoftFieldBox>
        )}
      />
      <SoftButton variant="primary" size="lg" loading={create.isPending} onPress={() => void submit()}>
        Создать и собрать
      </SoftButton>
    </View>
  );
};
