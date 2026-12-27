import { useState } from 'react';
import { Modal, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Check } from 'lucide-react-native';

import { MUSCLE_GROUPS, muscleGroupOf } from '@sportbot/api/entities/catalog';
import { Chip } from '@/shared/ui/kit/Chip';
import { Grid } from '@/shared/ui/kit/Grid';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { MultiChoice } from '@/shared/ui/kit/MultiChoice';
import { Screen } from '@/shared/ui/kit/Screen';
import { ScreenChromeProvider } from '@/shared/ui/kit/screen-chrome';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftStickyFooter } from '@/shared/ui/kit/SoftStickyFooter';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';
import { Text } from '@/shared/ui/kit/Typography';
import { MusclePicker3D } from '@/widgets/muscle-body/MusclePicker3D';

type Muscle = { code: string; name: string };

const NO_NAV = { navHeight: 0, navTarget: null };

type MuscleFilterPageProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Мышцы справочника: code и название */
  muscles: readonly Muscle[];
  /** Выбранные мышцы — коды */
  value: readonly string[];
  onApply: (codes: string[]) => void;
  /** Подпись кнопки по черновику выбора: «Показать 42 упражнения» */
  showLabel?: (codes: string[]) => string;
};

type DraftProps = Omit<MuscleFilterPageProps, 'open' | 'onOpenChange'> & { onClose: () => void };

// Черновик выбора: копится здесь и применяется кнопкой, список под страницей не мигает
const useMuscleDraft = (value: readonly string[]) => {
  const [codes, setCodes] = useState<string[]>([...value]);
  const [focus, setFocus] = useState<string | undefined>(value[0] ? muscleGroupOf(value[0])?.label : undefined);

  const toggle = (code: string) => {
    setCodes((prev) => (prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]));
    setFocus(muscleGroupOf(code)?.label);
  };

  // Группа целиком: не все выбраны — выбрать все, все — снять
  const toggleGroup = (label: string) => {
    const group = MUSCLE_GROUPS.find((g) => g.label === label);
    if (!group) return;
    const all = group.codes.every((c) => codes.includes(c));
    setCodes((prev) => (all ? prev.filter((c) => !group.codes.includes(c)) : [...new Set([...prev, ...group.codes])]));
    setFocus(label);
  };

  // Мышцы по отдельности — у каждой группы, где что-то выбрано, и у последней нажатой.
  // Только у последней — список пропадал, стоило нажать группу из одной мышцы («Пресс»)
  const expanded = MUSCLE_GROUPS.filter(
    (g) => g.codes.length > 1 && (g.label === focus || g.codes.some((c) => codes.includes(c))),
  );

  return { codes, focus, expanded, toggle, toggleGroup };
};

const Draft = ({ muscles, value, onApply, onClose, showLabel = () => 'Показать' }: DraftProps) => {
  const { codes, focus, expanded, toggle, toggleGroup } = useMuscleDraft(value);
  const names = Object.fromEntries(muscles.map((m) => [m.code, m.name]));

  return (
    <Screen
      fullscreen
      className="px-gutter gap-4 pt-4"
      header={
        <SoftTopBar
          onBack={onClose}
          title="Какие мышцы?"
          subtitle={codes.length ? `выбрано: ${codes.length}` : 'можно несколько'}
        />
      }
      footer={
        <SoftStickyFooter className="flex-row items-center">
          {codes.length > 0 && (
            // Сброс сразу применяется и закрывает страницу — «Показать» после него лишний шаг
            <SoftButton size="lg" className="h-16" onPress={() => onApply([])}>
              Сбросить
            </SoftButton>
          )}
          <KeyButton icon={Check} className="min-w-0 flex-1" onPress={() => onApply(codes)}>
            {showLabel(codes)}
          </KeyButton>
        </SoftStickyFooter>
      }
    >
      <MusclePicker3D
        selected={codes}
        onToggle={toggle}
        label={`Выбор мышц на фигуре. Выбрано: ${codes.map((c) => names[c] ?? c).join(', ') || 'ничего'}`}
      />

      <Grid items={MUSCLE_GROUPS} columns={3} keyOf={(g) => g.label}>
        {(g) => {
          const picked = g.codes.filter((c) => codes.includes(c)).length;
          const all = picked === g.codes.length;
          return (
            <Chip
              selected={all}
              // Выбрана часть группы — показываем сколько
              count={picked > 0 && !all ? picked : undefined}
              className="h-11 w-full px-2"
              onPress={() => toggleGroup(g.label)}
            >
              {g.label}
            </Chip>
          );
        }}
      </Grid>

      {expanded.map((group) => (
        <View key={group.label} className="gap-2">
          <Text size="sm" className="px-1 text-sb-ink/55">
            {group.label} — по отдельности
          </Text>
          <MultiChoice
            accessibilityLabel={`${group.label}: мышцы по отдельности`}
            columns={2}
            options={group.codes.map((code) => ({ value: code, label: names[code] ?? code }))}
            value={codes}
            onChange={(next) => {
              // Нажата всегда одна мышца: находим, какая изменилась, чтобы раскрыть её группу
              const changed = group.codes.find((c) => next.includes(c) !== codes.includes(c));
              if (changed) toggle(changed);
            }}
          />
        </View>
      ))}

      {!focus && (
        <Text size="sm" className="px-1 text-sb-ink/55">
          Нажимай на мышцы на фигуре или выбирай группы.
        </Text>
      )}
    </Screen>
  );
};

// Фильтр по мышцам — порт widgets/catalog/MuscleFilterPage.tsx: отдельной страницей, тап по объёмной фигуре
// или по группе, выбрать можно несколько зон. Модальное окно на весь экран: фильтры под ним не теряются,
// системная «Назад» закрывает. Жестам фигуры внутри окна нужен свой GestureHandlerRootView
export const MuscleFilterPage = ({ open, onOpenChange, muscles, value, onApply, showLabel }: MuscleFilterPageProps) => (
  <Modal
    visible={open}
    animationType="slide"
    statusBarTranslucent
    navigationBarTranslucent
    onRequestClose={() => onOpenChange(false)}
  >
    {/* Новый черновик на каждое открытие: закрыли без «Показать» — выбор не меняется */}
    {open && (
      <GestureHandlerRootView style={{ flex: 1 }}>
        {/* Нижнего меню поверх окна нет — отступы под него не нужны */}
        <ScreenChromeProvider value={NO_NAV}>
          <Draft
            muscles={muscles}
            value={value}
            showLabel={showLabel}
            onClose={() => onOpenChange(false)}
            onApply={(codes) => {
              onApply(codes);
              onOpenChange(false);
            }}
          />
        </ScreenChromeProvider>
      </GestureHandlerRootView>
    )}
  </Modal>
);
