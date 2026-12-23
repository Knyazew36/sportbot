import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';

import {
  type LinkState,
  type UnlinkEmailInput,
  unlinkEmailSchema,
  type UnlinkEmailValues,
  useUnlinkEmail,
} from '@sportbot/api/entities/link';

import { getAccessToken } from '@/shared/api';
import { applyFieldErrors } from '@/shared/lib/form';
import { Button } from '@/shared/ui/kit/Button';
import { ScreenSection } from '@/shared/ui/kit/ScreenSection';
import { TextField } from '@/shared/ui/kit/TextField';
import { Text } from '@/shared/ui/kit/Typography';

import { clearLinkDraft } from '../lib/link-draft';

type UnlinkEmailProps = {
  email: NonNullable<LinkState['email']>;
  canUnlink: boolean;
  onDone: () => void;
};

// Отвязка с подтверждением: что случится и, если вход по токену, текущий пароль
export const UnlinkEmail = ({ email, canUnlink, onDone }: UnlinkEmailProps) => {
  const unlink = useUnlinkEmail();
  // Вход по данным мессенджера сам доказывает владение — пароль сервер спрашивает только с токеном
  const needsPassword = email.hasPassword && !!getAccessToken();
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<UnlinkEmailInput, unknown, UnlinkEmailValues>({
    resolver: zodResolver(unlinkEmailSchema(needsPassword)),
    defaultValues: { currentPassword: '' },
  });

  const submit = handleSubmit((values) =>
    unlink
      .mutateAsync(values)
      .then(() => {
        clearLinkDraft();
        onDone();
      })
      .catch((error) => applyFieldErrors(error, setError)),
  );

  if (!canUnlink)
    return (
      <ScreenSection>
        <Text size="lg">{email.address}</Text>
        <Text tone="soft">Это единственный способ входа. Сначала привяжи мессенджер.</Text>
      </ScreenSection>
    );

  return (
    <ScreenSection className="gap-4">
      <Text size="lg">{email.address}</Text>
      <Text tone="soft">
        Войти по почте больше не получится. Остальные устройства, где вход был по почте, выйдут из аккаунта.
      </Text>
      {needsPassword && (
        <Controller
          control={control}
          name="currentPassword"
          render={({ field: { value, onChange, onBlur } }) => (
            <TextField
              label="Текущий пароль"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              secureTextEntry
              autoComplete="current-password"
              autoCapitalize="none"
              error={errors.currentPassword}
            />
          )}
        />
      )}
      <Button variant="destructive" size="lg" block loading={unlink.isPending} onPress={() => void submit()}>
        Отвязать почту
      </Button>
    </ScreenSection>
  );
};
