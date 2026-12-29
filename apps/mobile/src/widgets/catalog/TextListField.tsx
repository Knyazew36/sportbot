import { View } from 'react-native';
import { Controller, useFieldArray, useFormContext } from 'react-hook-form';
import { Plus, X } from 'lucide-react-native';

import { TEXT_LIST_MAX, type TextListInput } from '@sportbot/api/entities/catalog';
import { ErrorText } from '@/shared/ui/kit/ErrorText';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftTextarea } from '@/shared/ui/kit/SoftField';
import { Poster, Text } from '@/shared/ui/kit/Typography';

type ListForm = { steps: TextListInput; mistakes: TextListInput };

type TextListFieldProps = {
  name: keyof ListForm;
  label: string;
  placeholder: string;
  addLabel: string;
};

// Шаги или ошибки записи — порт widgets/catalog/TextListField.tsx: каждый пункт — отдельное поле,
// поэтому разбирать текст не нужно
export const TextListField = ({ name, label, placeholder, addLabel }: TextListFieldProps) => {
  const {
    control,
    formState: { errors },
  } = useFormContext<ListForm>();
  const { fields, append, remove } = useFieldArray({ control, name });
  const listErrors = errors[name];

  return (
    <View className="gap-2">
      <Text size="sm" medium className="px-1 text-sb-ink">
        {label}
      </Text>
      {fields.map((field, i) => (
        <View key={field.id} className="flex-row items-start gap-2">
          <View className="pt-4">
            <Poster size="sm" numeric className="w-6 text-sb-blue">
              {String(i + 1)}
            </Poster>
          </View>
          <View className="min-w-0 flex-1 gap-1">
            <Controller
              control={control}
              name={`${name}.${i}.value`}
              render={({ field: input }) => (
                <SoftTextarea
                  placeholder={placeholder}
                  accessibilityLabel={`${label}: пункт ${i + 1}`}
                  invalid={!!listErrors?.[i]?.value}
                  value={input.value}
                  onChangeText={input.onChange}
                  onBlur={input.onBlur}
                  className="min-h-14"
                />
              )}
            />
            <ErrorText errors={listErrors?.[i]?.value} />
          </View>
          <SoftButton
            variant="tonal"
            size="icon-sm"
            icon={X}
            className="mt-2.5"
            accessibilityLabel={`Убрать пункт ${i + 1}`}
            onPress={() => remove(i)}
          />
        </View>
      ))}
      <ErrorText errors={listErrors?.root ?? listErrors} />
      <SoftButton
        variant="tonal"
        size="sm"
        icon={Plus}
        className="min-h-11 self-start"
        disabled={fields.length >= TEXT_LIST_MAX}
        onPress={() => append({ value: '' })}
      >
        {addLabel}
      </SoftButton>
    </View>
  );
};
