import { zodResolver } from '@hookform/resolvers/zod';
import { Link, RefreshCw } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';

import {
  type ConfirmEmailLinkInput,
  confirmEmailLinkSchema,
  type ConfirmEmailLinkValues,
} from '@sportbot/api/entities/link';
import { CODE_LENGTH } from '@sportbot/api/entities/session';

import { applyFieldErrors } from '@/shared/lib/form';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftFieldBox } from '@/shared/ui/kit/SoftField';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { Text } from '@/shared/ui/kit/Typography';
import { CodeInput } from '@/widgets/code-input/CodeInput';
import { PasswordInput } from '@/widgets/password-input/PasswordInput';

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
    <SoftSection note={`Отправили код на ${email}. Он действует 15 минут.`} className="gap-4">
      <Controller
        control={control}
        name="code"
        render={({ field: { value, onChange, onBlur } }) => (
          <CodeInput value={value} onChange={onChange} onBlur={onBlur} length={CODE_LENGTH} error={errors.code} />
        )}
      />
      {needsPassword && (
        <Controller
          control={control}
          name="password"
          render={({ field: { value, onChange, onBlur } }) => (
            <SoftFieldBox
              label="Новый пароль"
              hint="Не короче 8 символов — с ним будешь входить по почте."
              error={errors.password?.message}
            >
              <PasswordInput value={value} onChangeText={onChange} onBlur={onBlur} autoComplete="new-password" />
            </SoftFieldBox>
          )}
        />
      )}
      <KeyButton icon={Link} loading={pending} onPress={() => void submit()}>
        Привязать почту
      </KeyButton>
      <SoftButton variant="tonal" icon={RefreshCw} loading={sending} disabled={secondsLeft > 0} onPress={onResend}>
        {secondsLeft > 0 ? `Отправить ещё раз через ${secondsLeft} с` : 'Отправить код ещё раз'}
      </SoftButton>
      <SoftButton variant="ghost" onPress={onChangeEmail}>
        Другой адрес
      </SoftButton>
    </SoftSection>
  );
};
