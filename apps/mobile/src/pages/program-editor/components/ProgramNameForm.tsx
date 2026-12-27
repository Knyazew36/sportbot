import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { type Program, programNameSchema, type ProgramNameValues } from '@sportbot/api/entities/program';
import { useRenameProgram } from '@/shared/local/entities/program';

import { applyFieldErrors } from '@/shared/lib/form';
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField';

// Название программы: сохраняется, когда поле теряет фокус или нажали «Готово» на клавиатуре
export const ProgramNameForm = ({ program }: { program: Program }) => {
  const rename = useRenameProgram();
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ProgramNameValues>({
    resolver: zodResolver(programNameSchema),
    values: { name: program.name },
  });

  const save = handleSubmit(({ name }) => {
    if (name === program.name) return;
    return rename.mutateAsync({ id: program.id, name }).catch((error) => applyFieldErrors(error, setError));
  });

  return (
    <SoftFieldBox
      label="Название программы"
      hint={program.publication === 'PUBLISHED' ? 'Новое название попадёт в каталог после проверки' : undefined}
      error={errors.name?.message}
    >
      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <SoftInput
            placeholder="Например, «Сила. Сплит на 3 дня»"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={() => {
              field.onBlur();
              void save();
            }}
            onSubmitEditing={() => void save()}
            returnKeyType="done"
          />
        )}
      />
    </SoftFieldBox>
  );
};
