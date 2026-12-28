import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Trash2 } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';

import {
  type Fast,
  type FastEditInput,
  fastEditSchema,
  type FastEditValues,
  toLocalInput,
} from '@sportbot/api/entities/fasting';

import { applyFieldErrors } from '@/shared/lib/form';
import { capitalize, formatDate } from '@/shared/lib/format';
import { useDeleteFast, useUpdateFast } from '@/shared/local/entities/fasting';
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SheetSection } from '@/shared/ui/kit/SheetSection';
import { SoftButton } from '@/shared/ui/kit/SoftButton';

import type { FastingFlow } from '../model/use-fasting-flow';
import { MomentField } from './MomentField';

const EditForm = ({ fast, onDone }: { fast: Fast; onDone: () => void }) => {
  const update = useUpdateFast();
  const remove = useDeleteFast();
  // «Сейчас» берём один раз при открытии: потолок полей не должен ползти, пока форма открыта
  const [now] = useState(() => new Date());
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<FastEditInput, unknown, FastEditValues>({
    resolver: zodResolver(fastEditSchema),
    defaultValues: {
      startedAt: toLocalInput(fast.startedAt),
      endedAt: fast.endedAt ? toLocalInput(fast.endedAt) : toLocalInput(now),
    },
  });

  const save = handleSubmit((values) =>
    update
      .mutateAsync({ id: fast.id, ...values })
      .then(onDone)
      .catch((error) => applyFieldErrors(error, setError)),
  );

  return (
    <SheetSection className="gap-4">
      <Controller
        control={control}
        name="startedAt"
        render={({ field }) => (
          <MomentField
            label="Последняя еда"
            value={field.value}
            onChange={field.onChange}
            error={errors.startedAt?.message}
            max={now}
          />
        )}
      />
      <Controller
        control={control}
        name="endedAt"
        render={({ field }) => (
          <MomentField
            label="Первая еда"
            value={field.value}
            onChange={field.onChange}
            error={errors.endedAt?.message}
            max={now}
          />
        )}
      />
      <KeyButton tone="fast" icon={Check} disabled={!isDirty || update.isPending} onPress={() => void save()}>
        Сохранить
      </KeyButton>
      <ConfirmAction
        trigger={<SoftButton variant="danger" size="lg" icon={Trash2} />}
        title="Удалить запись?"
        description="Голодание пропадёт из истории и из серии. Вернуть его не получится."
        confirmLabel="Удалить"
        onConfirm={() => remove.mutateAsync(fast.id).then(onDone)}
      >
        Удалить запись
      </ConfirmAction>
    </SheetSection>
  );
};

// Правка записи из истории: время начала и конца, удаление
export const FastEditSheet = ({ flow }: { flow: FastingFlow }) => {
  const { fast, open } = flow.edit;

  return (
    <Sheet
      open={open}
      onOpenChange={flow.setEditOpen}
      title="Запись голодания"
      description={fast?.endedAt ? capitalize(formatDate(fast.endedAt, 'EEEE, d MMMM')) : undefined}
    >
      {fast ? (
        // Другая запись или новое открытие — форма с её значениями
        <EditForm key={`${fast.id}:${flow.opened}`} fast={fast} onDone={() => flow.setEditOpen(false)} />
      ) : null}
    </Sheet>
  );
};
