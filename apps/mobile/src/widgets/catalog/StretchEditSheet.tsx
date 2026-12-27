import { useState } from 'react';
import { View } from 'react-native';
import { Controller, FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Send } from 'lucide-react-native';

import {
  type CatalogStretch,
  type StretchProposalInput,
  stretchProposalSchema,
  type StretchProposalValues,
  toTextList,
  useProposeStretch,
} from '@sportbot/api/entities/catalog';

import { applyFieldErrors } from '@/shared/lib/form';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftFieldBox, SoftTextarea } from '@/shared/ui/kit/SoftField';
import { AccountOnly } from '@/widgets/account-required/AccountRequired';
import { Text } from '@/shared/ui/kit/Typography';

import { StretchFields } from './StretchFields';
import { FieldSection } from './FieldSection';

type StretchEditSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  stretch: CatalogStretch;
};

// Картинку здесь не меняют: выбор фото с устройства — отдельная задача (expo-image-picker), как в ExerciseEditSheet
const ProposalForm = ({ stretch, onSent }: { stretch: CatalogStretch; onSent: () => void }) => {
  const propose = useProposeStretch();
  const form = useForm<StretchProposalInput, unknown, StretchProposalValues>({
    resolver: zodResolver(stretchProposalSchema),
    defaultValues: {
      name: stretch.name,
      howTo: stretch.howTo ?? '',
      steps: toTextList(stretch.steps),
      mistakes: toTextList(stretch.mistakes),
      holdSeconds: String(stretch.holdSeconds),
      perSide: stretch.perSide,
      muscles: stretch.muscles.map((m) => m.id),
      comment: '',
    },
  });
  const { comment: _comment, ...changed } = form.formState.dirtyFields;
  const errors = form.formState.errors;

  // Бэк сам оставит только реально изменённые поля — шлём форму целиком
  const submit = form.handleSubmit(({ comment, ...values }) =>
    propose
      .mutateAsync({ stretchId: stretch.id, comment: comment || undefined, ...values })
      .then(onSent)
      .catch((error) => applyFieldErrors(error, form.setError)),
  );

  return (
    <FormProvider {...form}>
      <View className="gap-4 pt-1">
        <Text size="sm" className="text-sb-ink/55">
          Поправь, что неверно. Запись изменится после проверки администратором.
        </Text>
        <StretchFields />
        <FieldSection title="Комментарий">
          <Controller
            control={form.control}
            name="comment"
            render={({ field }) => (
              <SoftFieldBox label="Что было не так" error={errors.comment?.message}>
                <SoftTextarea
                  placeholder="Например: на картинке другое упражнение"
                  maxLength={500}
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                />
              </SoftFieldBox>
            )}
          />
        </FieldSection>
        <KeyButton
          icon={Send}
          loading={propose.isPending}
          // Один комментарий — не правка: для него есть жалоба текстом
          disabled={!Object.keys(changed).length}
          onPress={() => void submit()}
        >
          На модерацию
        </KeyButton>
      </View>
    </FormProvider>
  );
};

// «Предложить правку» растяжки — порт widgets/catalog/StretchEditSheet.tsx: правка полями уходит администратору
export const StretchEditSheet = ({ open, onOpenChange, stretch }: StretchEditSheetProps) => {
  const [sent, setSent] = useState(false);

  const close = (next: boolean) => {
    onOpenChange(next);
    if (!next) setSent(false);
  };

  return (
    <Sheet
      open={open}
      onOpenChange={close}
      title={sent ? 'Спасибо!' : 'Предложить правку'}
      description={sent ? 'Правка у администратора. Бот напишет, когда её проверят.' : `«${stretch.name}»`}
    >
      {sent ? (
        <SoftButton variant="tonal" size="lg" icon={Check} onPress={() => close(false)}>
          Готово
        </SoftButton>
      ) : (
        open && (
          <AccountOnly reason="Правки справочника проверяет администратор, им нужен автор.">
            <ProposalForm stretch={stretch} onSent={() => setSent(true)} />
          </AccountOnly>
        )
      )}
    </Sheet>
  );
};
