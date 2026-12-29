import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Plus } from 'lucide-react-native';

import {
  type StretchFormInput,
  stretchFormSchema,
  type StretchFormValues,
  useCreateDraft,
} from '@sportbot/api/entities/catalog';
import { useSaveStretch, useUploadCatalogImage } from '@sportbot/api/entities/admin';

import { useIsGuest } from '@/shared/api';
import { routeHref, ROUTES } from '@/shared/config/routes';
import { useCreateLocalStretch } from '@/shared/local/entities/catalog';
import { applyFieldErrors } from '@/shared/lib/form';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SoftButton } from '@/shared/ui/kit/SoftButton';

import { SimilarEntries } from './SimilarEntries';
import { StretchFields } from './StretchFields';

type CreatedStretch = { id: number; name: string };

const DEFAULTS: StretchFormInput = {
  name: '',
  howTo: '',
  steps: [],
  mistakes: [],
  holdSeconds: '30',
  perSide: true,
  kind: 'COOLDOWN',
  imagePath: null,
  muscles: [],
};

const stretchHref = (id: number) => routeHref(ROUTES.STRETCH, { stretchId: id });

type CreateFormProps = {
  direct: boolean;
  onCreated: (stretch: CreatedStretch, pickedSimilar?: boolean) => void;
};

// Своя растяжка — личной записью (и у админа тоже): публикация в справочник отдельно, с карточки.
// Из админки (direct) запись сразу попадает в общий справочник
const CreateForm = ({ direct, onCreated }: CreateFormProps) => {
  const createDraft = useCreateDraft();
  const createLocal = useCreateLocalStretch();
  const guest = useIsGuest();
  const saveStretch = useSaveStretch();
  const upload = useUploadCatalogImage();
  const form = useForm<StretchFormInput, unknown, StretchFormValues>({
    resolver: zodResolver(stretchFormSchema),
    defaultValues: DEFAULTS,
  });

  const save = (values: StretchFormValues) => {
    if (guest) return createLocal.mutateAsync(values);
    if (direct) return saveStretch.mutateAsync({ id: null, ...values });
    return createDraft.mutateAsync({
        kind: 'stretch',
        name: values.name,
        // У растяжки мышцы одного вида — в черновике они идут списком primary
        primary: values.muscles,
        technique: values.howTo ?? undefined,
        steps: values.steps,
        mistakes: values.mistakes,
        holdSeconds: values.holdSeconds,
        perSide: values.perSide,
        imagePath: values.imagePath ?? undefined,
    });
  };

  const submit = form.handleSubmit((values) =>
    save(values)
      // У только что созданного черновика запись есть всегда — null бывает лишь у удалённых
      .then((entry) => onCreated({ id: entry.id, name: entry.name }))
      .catch((error) => applyFieldErrors(error, form.setError)),
  );

  return (
    <FormProvider {...form}>
      <View className="gap-4 pt-1">
        <StretchFields
          showKind={direct}
          images={direct ? { upload, initialUrl: null } : undefined}
          // Похожие ищет сервер — гостю подсказки нет
          afterName={(name) =>
            guest ? null : (
              <SimilarEntries
                kind="stretch"
                name={name}
                hint="Не то? Заполни поля ниже — создадим новое."
                onPick={(entry) => onCreated(entry, true)}
              />
            )
          }
        />
        <KeyButton icon={Plus} loading={createDraft.isPending || createLocal.isPending || saveStretch.isPending} onPress={() => void submit()}>
          {direct ? 'Добавить в справочник' : 'Сохранить'}
        </KeyButton>
      </View>
    </FormProvider>
  );
};

type StretchCreateSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Из админки: запись сразу попадает в общий справочник */
  direct?: boolean;
};

// Новая растяжка (business-tz, 5.5) — порт widgets/catalog/StretchCreateSheet.tsx, как новое упражнение
export const StretchCreateSheet = ({ open, onOpenChange, direct = false }: StretchCreateSheetProps) => {
  const [created, setCreated] = useState<CreatedStretch | null>(null);
  const guest = useIsGuest();

  const close = (next: boolean) => {
    onOpenChange(next);
    if (!next) setCreated(null);
  };

  const done = (stretch: CreatedStretch, pickedSimilar?: boolean) => {
    if (pickedSimilar) {
      // Похожее уже есть в справочнике — показываем его карточку вместо создания дубля
      close(false);
      router.push(stretchHref(stretch.id));
    } else setCreated(stretch);
  };

  return (
    <Sheet
      open={open}
      onOpenChange={close}
      title={created ? (direct ? 'Добавлено' : 'Сохранено') : 'Новая растяжка'}
      description={
        guest
          ? created
            ? `«${created.name}» уже может попасть в твою заминку. После входа она переедет в аккаунт.`
            : 'Пока хранится на этом телефоне, после входа переедет в аккаунт.'
          : created
          ? direct
            ? `«${created.name}» уже в справочнике.`
            : `«${created.name}» уже может попасть в твою заминку. Чтобы она появилась в общем справочнике, нажми «Опубликовать» на карточке.`
          : direct
            ? 'Запись сразу попадёт в справочник.'
            : 'Будет видна только тебе. В общий справочник — по кнопке «Опубликовать», после проверки.'
      }
    >
      {created ? (
        <View className="gap-3">
          <SoftButton
            size="lg"
            onPress={() => {
              // Шторка рисуется поверх всего стека — сперва закрываем
              close(false);
              router.push(stretchHref(created.id));
            }}
          >
            Открыть карточку
          </SoftButton>
          <KeyButton icon={Check} onPress={() => close(false)}>
            Готово
          </KeyButton>
        </View>
      ) : (
        open && (
          <CreateForm direct={direct} onCreated={done} />
        )
      )}
    </Sheet>
  );
};
