import { zodResolver } from '@hookform/resolvers/zod';
import { Check } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';

import { type FastMomentInput, fastMomentSchema, toLocalInput } from '@sportbot/api/entities/fasting';

import { applyFieldErrors } from '@/shared/lib/form';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SheetSection } from '@/shared/ui/kit/SheetSection';

import { MOMENT_TEXT } from '../model/moment-text';
import type { FastingFlow } from '../model/use-fasting-flow';
import { MomentField } from './MomentField';

// Форма живёт отдельным компонентом: значение по умолчанию берётся в момент открытия шторки
const MomentForm = ({ flow }: { flow: FastingFlow }) => {
  const { kind, active } = flow.moment;
  const text = MOMENT_TEXT[kind];
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FastMomentInput, unknown, string>({
    resolver: zodResolver(fastMomentSchema),
    // Начало идущего голодания правим от его текущего значения, остальное — от «сейчас»
    defaultValues: { at: toLocalInput(kind === 'restart' && active ? active.startedAt : flow.now) },
  });

  const submit = handleSubmit((at) => flow.submitMoment(at).catch((error) => applyFieldErrors(error, setError)));

  return (
    <SheetSection>
      <Controller
        control={control}
        name="at"
        render={({ field }) => (
          <MomentField
            label={text.label}
            value={field.value}
            onChange={field.onChange}
            error={errors.at?.message}
            max={new Date(flow.now)}
            // Конец не может быть раньше начала идущего голодания
            min={kind === 'finish' && active ? new Date(active.startedAt) : undefined}
          />
        )}
      />
      <KeyButton tone="fast" icon={Check} disabled={isSubmitting} onPress={() => void submit()}>
        {text.submit}
      </KeyButton>
    </SheetSection>
  );
};

// «Забыл нажать»: начать или закончить голодание задним числом, поправить начало идущего
export const MomentSheet = ({ flow }: { flow: FastingFlow }) => {
  const text = MOMENT_TEXT[flow.moment.kind];

  return (
    <Sheet open={flow.moment.open} onOpenChange={flow.setMomentOpen} title={text.title} description={text.description}>
      {/* Новое открытие — новая форма: время по умолчанию берётся заново */}
      <MomentForm key={flow.opened} flow={flow} />
    </Sheet>
  );
};
