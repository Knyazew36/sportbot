import { View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  type AdminProgramTag,
  type AdminProgramTagGroup,
  programTagSchema,
  type ProgramTagValues,
  useCreateProgramTag,
  useUpdateProgramTag,
} from '@sportbot/api/entities/admin';

import { applyFieldErrors } from '@/shared/lib/form';
import { ChoiceGroup, ChoiceTile } from '@/shared/ui/kit/ChoiceTile';
import { ErrorText } from '@/shared/ui/kit/ErrorText';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftFieldBox, SoftInput, SoftLabel } from '@/shared/ui/kit/SoftField';

// Создание и правка тега одной формой: у правки есть tag, у создания нет
export const TagForm = ({
  tag,
  groups,
  onDone,
}: {
  tag?: AdminProgramTag;
  groups: AdminProgramTagGroup[];
  onDone: () => void;
}) => {
  const create = useCreateProgramTag();
  const update = useUpdateProgramTag();
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ProgramTagValues>({
    resolver: zodResolver(programTagSchema),
    defaultValues: { code: tag?.code ?? '', name: tag?.name ?? '', groupId: tag?.groupId ?? groups[0]?.id },
  });

  const submit = handleSubmit((values) =>
    (tag ? update.mutateAsync({ id: tag.id, ...values }) : create.mutateAsync(values))
      .then(onDone)
      .catch((error) => applyFieldErrors(error, setError)),
  );

  return (
    <View className="gap-3">
      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <SoftFieldBox label="Название чипа" error={errors.name?.message}>
            <SoftInput placeholder="Например, «Дом»" value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} />
          </SoftFieldBox>
        )}
      />
      {/* Плитками, а не выпадающим списком: форма уже в шторке, вторая поверх неё не нужна */}
      <View className="gap-2">
        <SoftLabel>Группа</SoftLabel>
        <Controller
          control={control}
          name="groupId"
          render={({ field }) => (
            <ChoiceGroup accessibilityLabel="Группа" columns={2}>
              {groups.map((g) => (
                <ChoiceTile key={g.id} title={g.name} selected={field.value === g.id} onSelect={() => field.onChange(g.id)} />
              ))}
            </ChoiceGroup>
          )}
        />
        <ErrorText errors={errors.groupId} />
      </View>
      <Controller
        control={control}
        name="code"
        render={({ field }) => (
          <SoftFieldBox label="Код для импорта" error={errors.code?.message}>
            <SoftInput
              placeholder="home"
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
        {tag ? 'Сохранить' : 'Добавить'}
      </SoftButton>
    </View>
  );
};
