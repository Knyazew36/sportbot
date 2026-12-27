import { View } from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';

import type { ReactNode } from 'react';

import { DayCell, DayLegend, MonthGrid } from '@/shared/ui/kit/DayCell';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';

import { CELL_MARK, LEGEND, WEEKDAYS } from './calendar-cells';
import { type DayMark, MARK_LABEL } from './marks';

type MonthCalendarProps = {
  month: string;
  /** Сколько пустых клеток до первого числа (понедельник — 0) */
  lead: number;
  days: { day: number; mark: DayMark }[];
  selected?: number;
  /** Сегодняшнее число, если показан текущий месяц: граница прошлого и будущего */
  today?: number;
  /** Итог месяца одной строкой: «9 тренировок, 2 пропуска» — чтобы не пересчитывать клетки */
  summary?: string;
  onSelect?: (day: number) => void;
  /** Детали выбранного дня под календарём */
  children?: ReactNode;
  /** Листание месяцев; без них — только название месяца */
  onPrev?: () => void;
  onNext?: () => void;
};

// Календарь месяца с отметками дней — порт widgets/stats/MonthCalendar.tsx: тренировка, пропуск,
// тренировочный день, пауза. Нажимается только тренировка — остальные клетки просто показывают отметку
export const MonthCalendar = ({
  month,
  lead,
  days,
  selected,
  today,
  summary,
  onSelect,
  children,
  onPrev,
  onNext,
}: MonthCalendarProps) => (
  <SoftSection title="Календарь">
    <Tile className="gap-4 px-2">
      <View className="flex-row items-center justify-between gap-2 px-1">
        {onPrev ? (
          <SoftButton variant="tonal" size="icon" icon={ChevronLeft} onPress={onPrev} accessibilityLabel="Прошлый месяц" />
        ) : (
          <View className="size-11" />
        )}
        <Title size="md" className="min-w-0 flex-1 text-center">
          {month}
        </Title>
        {onNext ? (
          <SoftButton variant="tonal" size="icon" icon={ChevronRight} onPress={onNext} accessibilityLabel="Следующий месяц" />
        ) : (
          <View className="size-11" />
        )}
      </View>
      {summary ? (
        <Text size="sm" className="px-2 text-center text-sb-ink/55">
          {summary}
        </Text>
      ) : null}
      <MonthGrid weekdays={WEEKDAYS}>
        {Array.from({ length: lead }, (_, i) => (
          <View key={`lead-${i}`} />
        ))}
        {days.map(({ day, mark }) => {
          const label = `${day} ${month.toLowerCase()}${day === today ? ', сегодня' : ''}: ${MARK_LABEL[mark]}`;
          const open = mark === 'done' && onSelect;
          return (
            <DayCell
              key={day}
              number={day}
              mark={CELL_MARK[mark]}
              isToday={day === today}
              selected={selected === day}
              onPress={open ? () => onSelect(day) : undefined}
              accessibilityLabel={open ? `${label}, открыть` : label}
            />
          );
        })}
      </MonthGrid>
      <DayLegend items={LEGEND} />
    </Tile>
    {children}
  </SoftSection>
);
