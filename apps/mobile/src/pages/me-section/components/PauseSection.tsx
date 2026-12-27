import { zodResolver } from '@hookform/resolvers/zod';
import { Pause } from 'lucide-react-native';
import { Controller, useForm, useWatch } from 'react-hook-form';

import { useIsGuest } from '@/shared/api';
import { useEndPause, useStartPause } from '@/shared/local/entities/day';
import { type PauseInput, pauseSchema, type Profile } from '@sportbot/api/entities/profile';

import { applyFieldErrors } from '@/shared/lib/form';
import { formatDate } from '@/shared/lib/format';
import { Banner } from '@/shared/ui/kit/Banner';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text } from '@/shared/ui/kit/Typography';

import { TermFields } from './TermFields';

const PauseForm = () => {
  const start = useStartPause();
  const guest = useIsGuest();
  const {
    control,
    handleSubmit,
    setValue,
    setError,
    formState: { errors },
  } = useForm<PauseInput, unknown, string | null>({
    resolver: zodResolver(pauseSchema),
    defaultValues: { term: 'date', endDate: '' },
  });
  const term = useWatch({ control, name: 'term' });

  const save = handleSubmit((endDate) => start.mutateAsync(endDate).catch((error) => applyFieldErrors(error, setError)));

  return (
    <Tile className="gap-3">
      <Text size="sm" className="text-sb-ink/70">{guest ? 'Серия не сгорит' : 'Бот замолчит, а серия не сгорит'} — например, на время отпуска или болезни.</Text>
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
            dateLabel="Дата окончания паузы"
          />
        )}
      />
      <SoftButton variant="tonal" size="lg" icon={Pause} loading={start.isPending} onPress={() => void save()}>
        Поставить паузу
      </SoftButton>
    </Tile>
  );
};

// Пауза «до даты» или «до отмены», снять досрочно — порт pages/me-section/components/PauseSection.tsx
export const PauseSection = ({ profile, title }: { profile: Profile; title?: string }) => {
  const end = useEndPause();
  const { pause } = profile;

  return (
    <SoftSection title={title} aside="серия сохраняется">
      {pause ? (
        <Banner
          tone="warn"
          icon={Pause}
          action={{
            label: pause.expired ? 'Вернуться' : 'Снять',
            disabled: end.isPending,
            onPress: () => end.mutate(),
          }}
        >
          {`${pause.expired ? 'Пауза закончилась' : 'На паузе'} ${
            pause.endDate ? `до ${formatDate(pause.endDate, 'd MMMM')}` : 'до отмены'
          }`}
        </Banner>
      ) : (
        <PauseForm />
      )}
    </SoftSection>
  );
};
