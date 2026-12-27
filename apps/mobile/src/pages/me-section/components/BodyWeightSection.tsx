import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Scale } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';

import { type BodyWeightInput, bodyWeightSchema, type BodyWeightValues, type Profile } from '@sportbot/api/entities/profile';
import { useIsGuest } from '@/shared/api';
import { useAddBodyWeight, useUpdateProfile } from '@/shared/local/entities/profile';

import { applyFieldErrors } from '@/shared/lib/form';
import { ChoiceGroup, ChoiceTile } from '@/shared/ui/kit/ChoiceTile';
import { Icon } from '@/shared/ui/kit/Icon';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { Text } from '@/shared/ui/kit/Typography';

import { WEIGHT_ASK_OPTIONS } from '../model/options';
import { BodyWeightChart } from './BodyWeightChart';

type Frequency = Profile['weightAskFrequency'];

// Частота вопроса: строка с текущим значением, выбор — в шторке
const WeightAsk = ({ profile }: { profile: Profile }) => {
  const update = useUpdateProfile();
  const [open, setOpen] = useState(false);

  return (
    <>
      <RowGroup>
        <Row
          title="Бот спрашивает вес"
          meta={WEIGHT_ASK_OPTIONS.find((o) => o.value === profile.weightAskFrequency)?.label}
          chevron
          onPress={() => setOpen(true)}
        />
      </RowGroup>
      <Sheet open={open} onOpenChange={setOpen} title="Бот спрашивает вес">
        <View className="pb-2">
          <ChoiceGroup accessibilityLabel="Как часто бот спрашивает вес">
            {WEIGHT_ASK_OPTIONS.map((o) => (
              <ChoiceTile
                key={o.value}
                title={o.label}
                selected={o.value === profile.weightAskFrequency}
                onSelect={() => {
                  if (o.value !== profile.weightAskFrequency) update.mutate({ weightAskFrequency: o.value as Frequency });
                  setOpen(false);
                }}
              />
            ))}
          </ChoiceGroup>
        </View>
      </Sheet>
    </>
  );
};

// Вес тела — порт pages/me-section/components/BodyWeightSection.tsx: запись за сегодня, график по периодам,
// частота вопроса от бота
export const BodyWeightSection = ({ profile, title }: { profile: Profile; title?: string }) => {
  const add = useAddBodyWeight();
  const guest = useIsGuest();
  const last = profile.lastBodyWeight?.toString().replace('.', ',');
  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<BodyWeightInput, unknown, BodyWeightValues>({
    resolver: zodResolver(bodyWeightSchema),
    defaultValues: { value: '' },
  });

  const save = handleSubmit(({ value }) =>
    add
      .mutateAsync(value)
      .then(() => reset())
      .catch((error) => applyFieldErrors(error, setError)),
  );

  return (
    <SoftSection title={title} aside={last ? `последний ${last} кг` : undefined}>
      <View className="gap-3">
        <Controller
          control={control}
          name="value"
          render={({ field: { value, onChange, onBlur } }) => (
            <SoftFieldBox label="Вес сегодня" error={errors.value?.message}>
              <SoftInput
                lead={<Icon as={Scale} />}
                trail={
                  <Text size="sm" className="text-sb-ink/55 pr-1.5">
                    кг
                  </Text>
                }
                placeholder={last ?? '—'}
                keyboardType="decimal-pad"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                returnKeyType="done"
                onSubmitEditing={() => void save()}
              />
            </SoftFieldBox>
          )}
        />
        <KeyButton icon={Check} loading={add.isPending} onPress={() => void save()}>
          Записать
        </KeyButton>
      </View>
      <BodyWeightChart />
      {!guest && <WeightAsk profile={profile} />}
    </SoftSection>
  );
};
