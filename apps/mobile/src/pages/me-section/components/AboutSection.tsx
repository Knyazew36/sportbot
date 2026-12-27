import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { Controller, useForm } from 'react-hook-form';

import { displayNameSchema, type DisplayNameValues, type Gender, GENDERS, paletteForGender, type Profile } from '@sportbot/api/entities/profile';
import { useUpdateProfile } from '@/shared/local/entities/profile';
import { sportUserKeys } from '@sportbot/api/entities/sport-user';

import { applyFieldErrors } from '@/shared/lib/form';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { ChoiceGroup, ChoiceTile } from '@/shared/ui/kit/ChoiceTile';
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField';
import { SoftSection } from '@/shared/ui/kit/SoftSection';

// Имя, которое видят друзья: сохраняется при уходе из поля
const NameForm = ({ profile }: { profile: Profile }) => {
  const update = useUpdateProfile();
  const queryClient = useQueryClient();
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<DisplayNameValues>({
    resolver: zodResolver(displayNameSchema),
    values: { displayName: profile.displayName },
  });

  const save = handleSubmit(({ displayName }) => {
    if (displayName === profile.displayName) return;
    return update
      .mutateAsync({ displayName })
      .then(() => queryClient.invalidateQueries({ queryKey: sportUserKeys.me }))
      .catch((error) => applyFieldErrors(error, setError));
  });

  return (
    <Controller
      control={control}
      name="displayName"
      render={({ field: { value, onChange, onBlur } }) => (
        <SoftFieldBox label="Имя для друзей" error={errors.displayName?.message}>
          <SoftInput
            value={value}
            onChangeText={onChange}
            onBlur={() => {
              onBlur();
              void save();
            }}
            returnKeyType="done"
            autoComplete="name"
          />
        </SoftFieldBox>
      )}
    />
  );
};

// Пол — данные о себе, поэтому рядом с именем, а не в оформлении.
// Заодно подбирает расцветку; вручную её меняют в «Оформлении»
const GenderField = ({ profile }: { profile: Profile }) => {
  const { setPalette } = useTheme();
  const update = useUpdateProfile();

  const changeGender = (gender: Gender) => {
    if (gender === profile.gender) return;
    update.mutate({ gender }, { onSuccess: () => setPalette(paletteForGender(gender)) });
  };

  return (
    <SoftFieldBox label="Пол">
      {/* Старые пользователи пол не выбирали — тогда ни один вариант не отмечен */}
      <ChoiceGroup accessibilityLabel="Пол" columns={2}>
        {GENDERS.map((g) => (
          <ChoiceTile key={g.value} title={g.label} selected={g.value === profile.gender} onSelect={() => changeGender(g.value)} />
        ))}
      </ChoiceGroup>
    </SoftFieldBox>
  );
};

// Имя и пол — порт pages/me-section/components/AboutSection.tsx: имя видят друзья, пол заодно подбирает расцветку
export const AboutSection = ({ profile, title }: { profile: Profile; title?: string }) => (
  <SoftSection title={title}>
    <NameForm profile={profile} />
    <GenderField profile={profile} />
  </SoftSection>
);
