import { useState } from 'react';
import { View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Plus } from 'lucide-react-native';
import { Controller, useForm, useWatch } from 'react-hook-form';

import { useIsGuest } from '@/shared/api';
import { useJoints } from '@/shared/local/entities/catalog';
import { useCreateLimitation, useDeleteLimitation, useLimitations } from '@/shared/local/entities/profile';
import { type LimitationInput, limitationSchema, type LimitationValues } from '@sportbot/api/entities/profile';

import { applyFieldErrors } from '@/shared/lib/form';
import { formatDate } from '@/shared/lib/format';
import { Chip } from '@/shared/ui/kit/Chip';
import { ErrorText } from '@/shared/ui/kit/ErrorText';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SheetSection } from '@/shared/ui/kit/SheetSection';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text } from '@/shared/ui/kit/Typography';

import { TermFields } from './TermFields';

const LimitationForm = ({ onDone }: { onDone: () => void }) => {
  const joints = useJoints();
  const create = useCreateLimitation();
  const {
    control,
    handleSubmit,
    setValue,
    setError,
    formState: { errors },
  } = useForm<LimitationInput, unknown, LimitationValues>({
    resolver: zodResolver(limitationSchema),
    defaultValues: { jointId: 0, term: 'date', endDate: '' },
  });
  const term = useWatch({ control, name: 'term' });

  const save = handleSubmit((values) =>
    create
      .mutateAsync(values)
      .then(onDone)
      .catch((error) => applyFieldErrors(error, setError)),
  );

  return (
    <View className="pb-2">
      <SheetSection title="Зона">
        <Controller
          control={control}
          name="jointId"
          render={({ field }) => (
            <View accessibilityLabel="Зона" className="flex-row flex-wrap gap-2">
              {(joints.data ?? []).map((j) => (
                <Chip key={j.id} selected={field.value === j.id} onPress={() => field.onChange(j.id)}>
                  {j.name}
                </Chip>
              ))}
            </View>
          )}
        />
        <ErrorText errors={errors.jointId} />
      </SheetSection>
      <SheetSection title="Срок">
        <Controller
          control={control}
          name="endDate"
          render={({ field }) => (
            <TermFields
              term={term}
              onTermChange={(v) => setValue('term', v)}
              endDate={field.value}
              onEndDateChange={field.onChange}
              error={errors.endDate}
              dateLabel="До какой даты"
            />
          )}
        />
        <KeyButton icon={Check} loading={create.isPending} onPress={() => void save()}>
          Добавить
        </KeyButton>
      </SheetSection>
    </View>
  );
};

// Ограничения по суставам — порт pages/me-section/components/LimitsSection.tsx: ⚠️ в комплексе
// и фильтр аналогов при замене
export const LimitsSection = ({ title }: { title?: string }) => {
  const limitations = useLimitations();
  const remove = useDeleteLimitation();
  const [open, setOpen] = useState(false);
  const guest = useIsGuest();

  return (
    <SoftSection title={title} note={guest ? 'Предупрежу в тренировке.' : 'Бот предупредит в тренировке.'}>
      {limitations.data?.length ? (
        <RowGroup>
          {limitations.data.map((l) => (
            <Row
              key={l.id}
              title={l.jointName}
              meta={l.endDate ? `до ${formatDate(l.endDate, 'd MMMM')}` : 'до отмены'}
              trail={
                <SoftButton variant="tonal" size="sm" disabled={remove.isPending} onPress={() => remove.mutate(l.id)}>
                  Снять
                </SoftButton>
              }
            />
          ))}
        </RowGroup>
      ) : (
        <Tile>
          <Text size="sm" className="text-sb-ink/55">
            Ограничений нет. Добавь, если что-то болит — {guest ? 'подскажу' : 'бот подскажет'} замену.
          </Text>
        </Tile>
      )}
      <SoftButton variant="tonal" icon={Plus} onPress={() => setOpen(true)}>
        Добавить ограничение
      </SoftButton>

      <Sheet
        open={open}
        onOpenChange={setOpen}
        title="Ограничение"
        // Дисклеймер при включении ограничения (frontend-tz, 13.4)
        description="Это подсказка для подбора упражнений, она не заменяет врача."
      >
        {open && <LimitationForm onDone={() => setOpen(false)} />}
      </Sheet>
    </SoftSection>
  );
};
