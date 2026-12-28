import { View } from 'react-native';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { type AdminStretch, useAdminStretch, useSaveStretch, useUploadCatalogImage } from '@sportbot/api/entities/admin';
import { type StretchFormInput, stretchFormSchema, type StretchFormValues, toTextList } from '@sportbot/api/entities/catalog';

import { applyFieldErrors } from '@/shared/lib/form';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { StretchFields } from '@/widgets/catalog/StretchFields';

import { ItemScreen, leaveItem } from './ItemScreen';
import { ItemStatus } from './ItemStatus';

// Растяжка справочника: все поля business-tz, 5.3
const StretchForm = ({ id, stretch }: { id: number | null; stretch: AdminStretch | null }) => {
  const save = useSaveStretch();
  const upload = useUploadCatalogImage();
  const form = useForm<StretchFormInput, unknown, StretchFormValues>({
    resolver: zodResolver(stretchFormSchema),
    defaultValues: {
      name: stretch?.name ?? '',
      howTo: stretch?.howTo ?? '',
      steps: toTextList(stretch?.steps),
      mistakes: toTextList(stretch?.mistakes),
      imageEndPath: stretch?.imageEndPath ?? null,
      holdSeconds: String(stretch?.holdSeconds ?? 30),
      perSide: stretch?.perSide ?? false,
      kind: stretch?.kind ?? 'COOLDOWN',
      imagePath: stretch?.imagePath ?? null,
      muscles: stretch?.muscles ?? [],
    },
  });

  const submit = form.handleSubmit((values) =>
    save
      .mutateAsync({ id, ...values })
      .then(leaveItem)
      .catch((error) => applyFieldErrors(error, form.setError)),
  );

  return (
    <ItemScreen
      title={stretch?.name ?? 'Новая запись'}
      subtitle="растяжка"
      saving={save.isPending}
      onSave={() => void submit()}
    >
      <FormProvider {...form}>
        <View className="px-gutter">
          <StretchFields
            showKind
            images={{ upload, initialUrl: stretch?.imageUrl ?? null, end: { initialUrl: stretch?.imageEndUrl ?? null } }}
          />
        </View>
      </FormProvider>
      {id != null && stretch ? <ItemStatus kind="stretch" id={id} item={stretch} /> : null}
    </ItemScreen>
  );
};

export const StretchEditor = ({ id }: { id: number | null }) => {
  const stretch = useAdminStretch(id);

  if (id == null) return <StretchForm id={null} stretch={null} />;
  if (stretch.data) return <StretchForm id={id} stretch={stretch.data} />;
  return (
    <ItemScreen title="Запись" subtitle="растяжка" saving={false} onSave={null}>
      <SoftQueryState query={stretch}>{() => null}</SoftQueryState>
    </ItemScreen>
  );
};
