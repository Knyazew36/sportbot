import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Flag } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';

import { reportSchema, useSendReport, type ReportValues } from '@sportbot/api/entities/feedback';

import { Button } from '@/shared/ui/kit/Button';
import { ErrorText } from '@/shared/ui/kit/ErrorText';
import { Input } from '@/shared/ui/kit/Input';
import { Sheet } from '@/shared/ui/kit/Sheet';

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
      <Button variant="outline" block icon={Flag} onPress={() => setOpen(true)}>
        Пожаловаться
      </Button>
      <Sheet
        open={open}
        onOpenChange={setOpen}
        title="Пожаловаться"
        description="Автор не узнает, кто отправил жалобу"
        footer={
          <Button block loading={report.isPending} onPress={submit}>
            Отправить
          </Button>
        }
      >
        <Controller
          control={control}
          name="reason"
          render={({ field: { value, onChange, onBlur } }) => (
            <Input
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder="Что не так"
              accessibilityLabel="Что не так"
              maxLength={800}
              multiline
              textAlignVertical="top"
              invalid={!!errors.reason}
              className="mx-gutter h-auto min-h-24 py-2.5"
            />
          )}
        />
        <ErrorText errors={errors.reason} />
      </Sheet>
    </>
  );
};
