import { View } from 'react-native';

import { cn } from '@/shared/lib/utils';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { ChoiceGroup, ChoiceTile } from '@/shared/ui/kit/ChoiceTile';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { SoftTabs } from '@/shared/ui/kit/SoftTabs';
import { Text } from '@/shared/ui/kit/Typography';

import { PALETTE_SWATCH, PALETTES, THEME_OPTIONS } from './options';

// Оформление — порт features/change-theme/ThemeSection.tsx: расцветку подбирает пол, здесь её меняют вручную;
// схема от неё независима. «Авто» — как в системе телефона (во фронте — как в мессенджере). Применяется сразу
export const ThemeSection = ({ title }: { title?: string }) => {
  const { palette, setPalette, choice, setChoice } = useTheme();

  return (
    <SoftSection title={title}>
      <ChoiceGroup accessibilityLabel="Расцветка" columns={2}>
        {PALETTES.map((p) => (
          <ChoiceTile
            key={p.value}
            title={p.label}
            lead={<View className={cn('size-10 shrink-0 rounded-full', PALETTE_SWATCH[p.value])} />}
            selected={p.value === palette}
            onSelect={() => setPalette(p.value)}
          />
        ))}
      </ChoiceGroup>
      <SoftTabs ariaLabel="Тема" options={THEME_OPTIONS} value={choice} onValueChange={setChoice} stretch />
      <Text size="xs" className="text-sb-ink/55 px-2">
        {choice === 'auto' ? 'Тема как в системе телефона' : 'Своя тема в приложении — система её не меняет'}
      </Text>
    </SoftSection>
  );
};
