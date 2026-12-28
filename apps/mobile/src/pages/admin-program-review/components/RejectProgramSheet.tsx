import { View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  rejectProgramSchema,
  type RejectProgramValues,
  useDeleteProgramReview,
  useRejectProgramReview,
  useTakeDownProgram,
} from '@sportbot/api/entities/admin';

import { applyFieldErrors } from '@/shared/lib/form';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftFieldBox, SoftTextarea } from '@/shared/ui/kit/SoftField';

/** reject — отказ в публикации или правке текста; takeDown — снять опубликованную из каталога; remove — удалить совсем */
export type ProgramRejectMode = 'reject' | 'takeDown' | 'remove';

const TEXT: Record<ProgramRejectMode, { title: string; action: string; note: string }> = {
  reject: { title: 'Отклонить', action: 'Отклонить', note: 'причину увидит автор' },
  takeDown: { title: 'Снять из каталога', action: 'Снять из каталога', note: 'причину увидит автор' },
  remove: {
    title: 'Удалить совсем',
    action: 'Удалить совсем',
    note: 'программа пропадёт и у автора, копии у взявших останутся',
  },
};

type RejectProgramSheetProps = {
  program: { id: number; name: string };
  /** null — шторка закрыта */
  mode: ProgramRejectMode | null;
  onClose: () => void;
  onDone: () => void;
};

const RejectForm = ({ id, mode, onDone }: { id: number; mode: ProgramRejectMode; onDone: () => void }) => {
  const reject = useRejectProgramReview();
  const takeDown = useTakeDownProgram();
  const remove = useDeleteProgramReview();
  const mutation = { reject, takeDown, remove }[mode];
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RejectProgramValues>({ resolver: zodResolver(rejectProgramSchema), defaultValues: { reason: '' } });

  const submit = handleSubmit(({ reason }) =>
    mutation
      .mutateAsync({ id, reason })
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
              placeholder="Например: в описании реклама, или упражнения не подходят новичкам, как заявлено"
              maxLength={200}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
            />
          </SoftFieldBox>
        )}
      />
      <SoftButton variant="danger" size="lg" loading={mutation.isPending} onPress={() => void submit()}>
        {TEXT[mode].action}
      </SoftButton>
    </View>
  );
};

// Отказ с причиной: бот перешлёт её автору, он исправит и отправит снова
export const RejectProgramSheet = ({ program, mode, onClose, onDone }: RejectProgramSheetProps) => (
  <Sheet
    open={!!mode}
    onOpenChange={(open) => !open && onClose()}
    title={TEXT[mode ?? 'reject'].title}
    description={`«${program.name}», ${TEXT[mode ?? 'reject'].note}`}
  >
    {mode ? (
      <RejectForm
        key={mode}
        id={program.id}
        mode={mode}
        onDone={() => {
          onClose();
          onDone();
        }}
      />
    ) : null}
  </Sheet>
);
