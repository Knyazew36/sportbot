import { zodResolver } from '@hookform/resolvers/zod';
import { Send } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';

import { feedbackSchema, useSendFeedback, type FeedbackValues } from '@sportbot/api/entities/feedback';

import { useIsGuest } from '@/shared/api';
import { applyFieldErrors } from '@/shared/lib/form';
import { ErrorText } from '@/shared/ui/kit/ErrorText';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SoftTextarea } from '@/shared/ui/kit/SoftField';

import { DESCRIPTION, GUEST_DESCRIPTION } from './texts';

type FeedbackSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

// Идея: короткое сообщение команде из профиля
export const FeedbackSheet = ({ open, onOpenChange }: FeedbackSheetProps) => {
  const send = useSendFeedback();
  const guest = useIsGuest();
  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<FeedbackValues>({ resolver: zodResolver(feedbackSchema), defaultValues: { text: '' } });

  // Неотправленный текст при закрытии шторки не стираем — только после отправки
  const submit = handleSubmit((values) =>
    send.mutate(values, {
      onSuccess: () => {
        reset();
        onOpenChange(false);
      },
      onError: (error) => applyFieldErrors(error, setError),
    }),
  );

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title="Идея"
      description={guest ? GUEST_DESCRIPTION : DESCRIPTION}
      footer={
        <KeyButton icon={Send} loading={send.isPending} onPress={submit}>
          Отправить
        </KeyButton>
      }
    >
      <Controller
        control={control}
        name="text"
        render={({ field: { value, onChange, onBlur } }) => (
          <SoftTextarea
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            placeholder="Что бесит, что сломалось, чего не хватает? Хоть одна строчка — мы читаем каждое сообщение"
            accessibilityLabel="Твоё сообщение"
            maxLength={1000}
            invalid={!!errors.text}
          />
        )}
      />
      <ErrorText errors={errors.text} />
    </Sheet>
  );
};
