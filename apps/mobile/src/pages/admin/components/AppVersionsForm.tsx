import { zodResolver } from '@hookform/resolvers/zod';
import { Check } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';

import { type AppVersionsValues, appVersionsSchema, useUpdateAppSettings } from '@sportbot/api/entities/app-settings';

import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField';
import { SoftSection } from '@/shared/ui/kit/SoftSection';

const FIELDS = [
  { name: 'latestVersion', label: 'Последняя версия в RuStore', hint: 'Кто старше — увидит баннер «Обновить»' },
  { name: 'minVersion', label: 'Минимальная версия', hint: 'Кто старше — не сможет пользоваться без обновления' },
] as const;

// Баннер и блокировка старых версий сборки из RuStore; пустое поле выключает
export const AppVersionsForm = ({ values }: { values: AppVersionsValues }) => {
  const update = useUpdateAppSettings();
  const { control, handleSubmit } = useForm<AppVersionsValues>({ resolver: zodResolver(appVersionsSchema), values });

  return (
    <SoftSection title="Обновление приложения">
      <View className="px-gutter gap-4">
        {FIELDS.map(({ name, label, hint }) => (
          <Controller
            key={name}
            control={control}
            name={name}
            render={({ field, fieldState }) => (
              <SoftFieldBox label={label} hint={hint} error={fieldState.error?.message}>
                <SoftInput
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  placeholder="1.0.6"
                  keyboardType="decimal-pad"
                />
              </SoftFieldBox>
            )}
          />
        ))}
        <KeyButton icon={Check} disabled={update.isPending} onPress={() => void handleSubmit((v) => update.mutate(v))()}>
          Сохранить
        </KeyButton>
      </View>
    </SoftSection>
  );
};
