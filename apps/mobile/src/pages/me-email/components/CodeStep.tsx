import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';

import {
  type ConfirmEmailLinkInput,
  confirmEmailLinkSchema,
  type ConfirmEmailLinkValues,
} from '@sportbot/api/entities/link';
import { CODE_LENGTH } from '@sportbot/api/entities/session';

import { applyFieldErrors } from '@/shared/lib/form';
import { Button } from '@/shared/ui/kit/Button';
import { CodeField } from '@/shared/ui/kit/CodeField';
import { ScreenSection } from '@/shared/ui/kit/ScreenSection';
import { TextField } from '@/shared/ui/kit/TextField';
import { Text } from '@/shared/ui/kit/Typography';

type CodeStepProps = {
  email: string;
  needsPassword: boolean;
  pending: boolean;
  sending: boolean;
  secondsLeft: number;
  onSubmit: (values: ConfirmEmailLinkValues) => Promise<void>;
  onResend: () => void;
  onChangeEmail: () => void;
};

export const CodeStep = ({
  email,
  needsPassword,
  pending,
  sending,
  secondsLeft,
  onSubmit,
  onResend,
  onChangeEmail,
}: CodeStepProps) => {
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ConfirmEmailLinkInput, unknown, ConfirmEmailLinkValues>({
    resolver: zodResolver(confirmEmailLinkSchema(needsPassword)),
    defaultValues: { code: '', password: '' },
  });

  const submit = handleSubmit((values) => onSubmit(values).catch((error) => applyFieldErrors(error, setError)));

  return (
    <ScreenSection className="gap-4">
      <Text tone="soft">{`Отправили код на ${email}. Он действует 15 минут.`}</Text>
      <CodeField control={control} name="code" length={CODE_LENGTH} error={errors.code} />
      {needsPassword && (
        <Controller
          control={control}
          name="password"
          render={({ field: { value, onChange, onBlur } }) => (
            <TextField
              label="Новый пароль"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              secureTextEntry
              autoComplete="new-password"
              autoCapitalize="none"
              description="Не короче 8 символов — с ним будешь входить по почте."
              error={errors.password}
            />
          )}
        />
      )}
      <Button size="lg" block loading={pending} onPress={() => void submit()}>
        Привязать почту
      </Button>
      <Button variant="outline" block loading={sending} disabled={secondsLeft > 0} onPress={onResend}>
        {secondsLeft > 0 ? `Отправить ещё раз через ${secondsLeft} с` : 'Отправить код ещё раз'}
      </Button>
      <Button variant="ghost" block onPress={onChangeEmail}>
        Другой адрес
      </Button>
    </ScreenSection>
  );
};
