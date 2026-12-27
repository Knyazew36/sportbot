import { zodResolver } from '@hookform/resolvers/zod';
import { Mail } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';

import { linkEmailSchema, type LinkEmailValues } from '@sportbot/api/entities/link';

import { applyFieldErrors } from '@/shared/lib/form';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField';
import { SoftSection } from '@/shared/ui/kit/SoftSection';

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
    <SoftSection note="Пришлём на адрес код из шести цифр." className="gap-4">
      <Controller
        control={control}
        name="email"
        render={({ field: { value, onChange, onBlur } }) => (
          <SoftFieldBox label="Почта" error={errors.email?.message}>
            <SoftInput
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              autoComplete="email"
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </SoftFieldBox>
        )}
      />
      <KeyButton icon={Mail} loading={pending} disabled={secondsLeft > 0} onPress={() => void submit()}>
        {secondsLeft > 0 ? `Получить код через ${secondsLeft} с` : 'Получить код'}
      </KeyButton>
    </SoftSection>
  );
};
