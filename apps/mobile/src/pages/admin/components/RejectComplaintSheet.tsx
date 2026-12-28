import { View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { rejectComplaintSchema, type RejectComplaintValues, useCloseComplaint } from '@sportbot/api/entities/admin';

import { applyFieldErrors } from '@/shared/lib/form';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftFieldBox, SoftTextarea } from '@/shared/ui/kit/SoftField';

type RejectComplaintSheetProps = {
  /** Жалоба, которую отклоняем; null — шторка закрыта */
  complaint: { id: number; entryName: string; isProposal: boolean } | null;
  onClose: () => void;
};

const RejectForm = ({ id, onDone }: { id: number; onDone: () => void }) => {
  const close = useCloseComplaint();
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RejectComplaintValues>({ resolver: zodResolver(rejectComplaintSchema), defaultValues: { reason: '' } });

  const submit = handleSubmit(({ reason }) =>
    close
      .mutateAsync({ id, status: 'REJECTED', reason: reason || undefined })
      .then(onDone)
      .catch((error) => applyFieldErrors(error, setError)),
  );

  return (
    <View className="gap-3">
      <Controller
        control={control}
        name="reason"
        render={({ field }) => (
          <SoftFieldBox label="Причина" error={errors.reason?.message}>
            <SoftTextarea
              placeholder="Например: на картинке как раз верное упражнение"
              maxLength={200}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
            />
          </SoftFieldBox>
        )}
      />
      <SoftButton variant="danger" size="lg" loading={close.isPending} onPress={() => void submit()}>
        Отклонить
      </SoftButton>
    </View>
  );
};

// Отказ с причиной: бот перешлёт её автору жалобы или правки
export const RejectComplaintSheet = ({ complaint, onClose }: RejectComplaintSheetProps) => (
  <Sheet
    open={!!complaint}
    onOpenChange={(open) => !open && onClose()}
    title={complaint?.isProposal ? 'Отклонить правку' : 'Отклонить жалобу'}
    description={complaint ? `«${complaint.entryName}», причину увидит автор` : undefined}
  >
    {complaint ? <RejectForm key={complaint.id} id={complaint.id} onDone={onClose} /> : null}
  </Sheet>
);
