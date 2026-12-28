import { View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  type AdminProgramTagGroup,
  programTagGroupSchema,
  type ProgramTagGroupValues,
  useCreateProgramTagGroup,
  useUpdateProgramTagGroup,
} from '@sportbot/api/entities/admin';

import { applyFieldErrors } from '@/shared/lib/form';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField';

// Создание и правка группы одной формой
export const TagGroupForm = ({ group, onDone }: { group?: AdminProgramTagGroup; onDone: () => void }) => {
  const create = useCreateProgramTagGroup();
  const update = useUpdateProgramTagGroup();
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ProgramTagGroupValues>({
    resolver: zodResolver(programTagGroupSchema),
    defaultValues: { code: group?.code ?? '', name: group?.name ?? '' },
  });

  const submit = handleSubmit((values) =>
    (group ? update.mutateAsync({ id: group.id, ...values }) : create.mutateAsync(values))
      .then(onDone)
      .catch((error) => applyFieldErrors(error, setError)),
  );

  return (
    <View className="gap-3">
      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <SoftFieldBox label="Название группы" error={errors.name?.message}>
            <SoftInput
              placeholder="Например, «Где занимаешься»"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
            />
          </SoftFieldBox>
        )}
      />
      <Controller
        control={control}
        name="code"
        render={({ field }) => (
          <SoftFieldBox label="Код для ссылки и импорта" error={errors.code?.message}>
            <SoftInput
              placeholder="place"
              autoCapitalize="none"
              autoCorrect={false}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
            />
          </SoftFieldBox>
        )}
      />
      <SoftButton variant="primary" size="lg" loading={create.isPending || update.isPending} onPress={() => void submit()}>
        {group ? 'Сохранить' : 'Добавить'}
      </SoftButton>
    </View>
  );
};
