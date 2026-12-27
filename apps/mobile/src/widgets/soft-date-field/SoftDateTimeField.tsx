import { useState } from 'react';
import { Platform, View } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid, type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { CalendarDays, Clock } from 'lucide-react-native';

import { formatDate } from '@/shared/lib/format';
import { haptic } from '@/shared/lib/haptics';
import { cn } from '@/shared/lib/utils';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Icon } from '@/shared/ui/kit/Icon';
import { PRESS } from '@/shared/ui/kit/press';
import { Pressable } from '@/shared/ui/kit/Pressable';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftLabel } from '@/shared/ui/kit/SoftField';
import { Text } from '@/shared/ui/kit/Typography';

import { type DateTimeMode, PATTERN, toDate } from './date-value';

type SoftDateTimeFieldProps = {
  mode: DateTimeMode;
  /** «2026-10-26» для даты, «08:30» для времени; пустая строка — не выбрано */
  value: string;
  onChange: (value: string) => void;
  /** Подпись над полем и заголовок шторки на iOS */
  label: string;
  /** Подпись уже есть рядом (срок паузы) — над полем не дублируем */
  hideLabel?: boolean;
  /** Крупная цифра по центру — когда поле главное на экране */
  large?: boolean;
  error?: { message?: string };
  placeholder?: string;
  minimumDate?: Date;
  maximumDate?: Date;
};

// Дата или время мягким полем. На Android системный диалог открывается сам, на iOS колесо или календарь
// в шторке с «Готово»: инлайн-пикер занял бы пол-экрана и мешал бы форме
export const SoftDateTimeField = ({
  mode,
  value,
  onChange,
  label,
  hideLabel,
  large,
  error,
  placeholder = 'Выбрать',
  minimumDate,
  maximumDate,
}: SoftDateTimeFieldProps) => {
  const { colors, scheme } = useTheme();
  const [open, setOpen] = useState(false);
  // На iOS колесо крутится без сохранения — значение уходит в форму только по «Готово»
  const [draft, setDraft] = useState(() => toDate(value, mode));

  const shown = value ? (mode === 'date' ? formatDate(value, 'd MMMM yyyy') : value) : null;

  const pick = () => {
    haptic.tap();
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: toDate(value, mode),
        mode,
        is24Hour: true,
        minimumDate,
        maximumDate,
        onChange: (event: DateTimePickerEvent, date?: Date) => {
          if (event.type === 'set' && date) onChange(format(date, PATTERN[mode]));
        },
      });
      return;
    }
    setDraft(toDate(value, mode));
    setOpen(true);
  };

  return (
    <View className="gap-2">
      {!hideLabel && <SoftLabel>{label}</SoftLabel>}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={shown ? `${label}: ${shown}` : label}
        onPress={pick}
        className={cn(
          'rounded-field bg-sb-ink/6 w-full flex-row items-center gap-2 border-2 px-4',
          large ? 'h-20 justify-center' : 'h-14 justify-between',
          error ? 'border-sb-danger' : open ? 'border-sb-blue' : 'border-transparent',
          PRESS,
        )}
      >
        {large ? (
          <Text className="font-display text-sb-ink text-[36px] leading-[52px]" style={{ fontVariant: ['tabular-nums'] }}>
            {shown ?? placeholder}
          </Text>
        ) : (
          <>
            <Text size="lg" numberOfLines={1} className={cn('min-w-0 flex-1', shown ? 'text-sb-ink' : 'text-sb-ink/35')}>
              {shown ?? placeholder}
            </Text>
            <Icon as={mode === 'date' ? CalendarDays : Clock} className="text-sb-ink/55 size-[18px] shrink-0" />
          </>
        )}
      </Pressable>
      {error?.message ? (
        <Text size="xs" accessibilityRole="alert" className="text-sb-danger px-1">
          {error.message}
        </Text>
      ) : null}

      {Platform.OS === 'ios' && (
        <Sheet
          open={open}
          onOpenChange={setOpen}
          title={label}
          footer={
            <SoftButton
              variant="primary"
              size="lg"
              onPress={() => {
                onChange(format(draft, PATTERN[mode]));
                setOpen(false);
              }}
            >
              Готово
            </SoftButton>
          }
        >
          <View className="items-center">
            <DateTimePicker
              value={draft}
              mode={mode}
              display={mode === 'date' ? 'inline' : 'spinner'}
              minimumDate={minimumDate}
              maximumDate={maximumDate}
              themeVariant={scheme}
              accentColor={colors.blue}
              textColor={colors.ink}
              onChange={(_event: DateTimePickerEvent, date?: Date) => date && setDraft(date)}
            />
          </View>
        </Sheet>
      )}
    </View>
  );
};
