import { View } from 'react-native';
import { Controller, type UseFormReturn } from 'react-hook-form';

import { type AdminRequest, type ModerationValues, useUploadCatalogImage } from '@sportbot/api/entities/admin';
import { useJoints } from '@sportbot/api/entities/catalog';
import { WEIGHT_MODE_ABOUT } from '@sportbot/api/lib/weight-mode';

import { Chip } from '@/shared/ui/kit/Chip';
import { MultiChoice } from '@/shared/ui/kit/MultiChoice';
import { SoftFieldBox, SoftTextarea } from '@/shared/ui/kit/SoftField';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { SoftTabs } from '@/shared/ui/kit/SoftTabs';
import { Text } from '@/shared/ui/kit/Typography';
import { ImageField } from '@/widgets/catalog/ImageField';

import { EQUIPMENT, WEIGHT_MODES } from '../lib/moderation';

type RequestEditFieldsProps = {
  request: AdminRequest;
  form: UseFormReturn<ModerationValues>;
};

// Исход «С правками»: картинка, инвентарь, вес, суставы и описание — с ними запись попадёт в справочник
export const RequestEditFields = ({ request, form }: RequestEditFieldsProps) => {
  const joints = useJoints();
  const upload = useUploadCatalogImage();
  const { control, setValue, formState } = form;

  return (
    <>
      <SoftSection title="Название">
        <Controller
          control={control}
          name="name"
          render={({ field }) => (
            <SoftFieldBox label="Название в справочнике" error={formState.errors.name?.message}>
              <SoftTextarea value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} className="min-h-14" />
            </SoftFieldBox>
          )}
        />
      </SoftSection>
      <SoftSection title="Картинка">
        <ImageField
          initialUrl={null}
          alt={request.entry?.name ?? ''}
          upload={upload}
          onUploaded={(path) => setValue('imagePath', path)}
        />
      </SoftSection>
      {request.kind === 'exercise' ? (
        <>
          <SoftSection title="Инвентарь">
            <Controller
              control={control}
              name="equipment"
              render={({ field }) => (
                <View className="flex-row flex-wrap gap-2">
                  {EQUIPMENT.map((e) => (
                    <Chip
                      key={e.value}
                      selected={(field.value ?? 'BARBELL') === e.value}
                      onPress={() => field.onChange(e.value)}
                    >
                      {e.label}
                    </Chip>
                  ))}
                </View>
              )}
            />
          </SoftSection>
          <SoftSection title="Как считать вес">
            <Controller
              control={control}
              name="weightMode"
              render={({ field }) => (
                <>
                  <SoftTabs
                    ariaLabel="Как считать вес"
                    options={WEIGHT_MODES}
                    value={field.value ?? ''}
                    onValueChange={(v) => field.onChange(v || null)}
                    stretch
                  />
                  <Text size="sm" className="px-2 text-sb-ink/55">
                    {field.value
                      ? WEIGHT_MODE_ABOUT[field.value]
                      : 'Как считать вес. Не выберешь — останется как у автора.'}
                  </Text>
                </>
              )}
            />
          </SoftSection>
          <SoftSection title="Суставы под нагрузкой" aside="для ограничений">
            <Controller
              control={control}
              name="jointIds"
              render={({ field }) => (
                <MultiChoice
                  accessibilityLabel="Суставы под нагрузкой"
                  options={(joints.data ?? []).map((j) => ({ value: j.id, label: j.name }))}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </SoftSection>
        </>
      ) : null}
      <SoftSection title="Описание">
        <Controller
          control={control}
          name="text"
          render={({ field }) => (
            <SoftFieldBox
              label={request.kind === 'exercise' ? 'Техника' : 'Как делать'}
              error={formState.errors.text?.message}
            >
              <SoftTextarea value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} />
            </SoftFieldBox>
          )}
        />
      </SoftSection>
    </>
  );
};
