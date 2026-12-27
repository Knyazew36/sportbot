import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Flag, Send } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';

import { reportSchema, useSendReport, type ReportValues } from '@sportbot/api/entities/feedback';

import { ErrorText } from '@/shared/ui/kit/ErrorText';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftTextarea } from '@/shared/ui/kit/SoftField';

type ReportButtonProps = {
  /** На что жалоба: «Программа #12 «Ноги», автор #7» — команда находит по номерам */
  subject: string;
};

export const ReportButton = ({ subject }: ReportButtonProps) => {
  const [open, setOpen] = useState(false);
  const report = useSendReport();
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ReportValues>({ resolver: zodResolver(reportSchema), defaultValues: { reason: '' } });

  const submit = handleSubmit(({ reason }) =>
    report.mutate(
      { text: `Жалоба. ${subject}\n${reason}` },
      {
        onSuccess: () => {
          reset();
          setOpen(false);
        },
      },
    ),
  );

  return (
    <>
      <SoftButton icon={Flag} onPress={() => setOpen(true)}>
        Пожаловаться
      </SoftButton>
      <Sheet
        open={open}
        onOpenChange={setOpen}
        title="Пожаловаться"
        description="Автор не узнает, кто отправил жалобу"
        footer={
          <KeyButton icon={Send} loading={report.isPending} onPress={submit}>
            Отправить
          </KeyButton>
        }
      >
        <Controller
          control={control}
          name="reason"
          render={({ field: { value, onChange, onBlur } }) => (
            <SoftTextarea
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder="Что не так"
              accessibilityLabel="Что не так"
              maxLength={800}
              invalid={!!errors.reason}
            />
          )}
        />
        <ErrorText errors={errors.reason} />
      </Sheet>
    </>
  );
};
