import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';

import { linkEmailSchema, type LinkEmailValues } from '@sportbot/api/entities/link';

import { applyFieldErrors } from '@/shared/lib/form';
import { Button } from '@/shared/ui/kit/Button';
import { ScreenSection } from '@/shared/ui/kit/ScreenSection';
import { TextField } from '@/shared/ui/kit/TextField';
import { Text } from '@/shared/ui/kit/Typography';

type EmailStepProps = {
  defaultEmail: string;
  pending: boolean;
  /** Пауза перед следующим письмом */
  secondsLeft: number;
  onSubmit: (email: string) => Promise<void>;
};

export const EmailStep = ({ defaultEmail, pending, secondsLeft, onSubmit }: EmailStepProps) => {
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LinkEmailValues>({ resolver: zodResolver(linkEmailSchema), defaultValues: { email: defaultEmail } });

  const submit = handleSubmit(({ email }) => onSubmit(email).catch((error) => applyFieldErrors(error, setError)));

  return (
    <ScreenSection className="gap-4">
      <Text tone="soft">Пришлём на адрес код из шести цифр.</Text>
      <Controller
        control={control}
        name="email"
        render={({ field: { value, onChange, onBlur } }) => (
          <TextField
            label="Почта"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            autoComplete="email"
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.email}
          />
        )}
      />
      <Button size="lg" block loading={pending} disabled={secondsLeft > 0} onPress={() => void submit()}>
        {secondsLeft > 0 ? `Получить код через ${secondsLeft} с` : 'Получить код'}
      </Button>
    </ScreenSection>
  );
};
