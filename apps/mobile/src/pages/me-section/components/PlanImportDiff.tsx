import { View } from 'react-native';

import type { ProgramImportReport } from '@sportbot/api/entities/program';

import { cn } from '@/shared/lib/utils';
import { Eyebrow, Poster, Text, Title } from '@/shared/ui/kit/Typography';

import { COMPLEX_STATUS_LABEL, EXERCISE_STATUS_LABEL, summaryText } from '../lib/import-labels';

const Lines = ({ title, items, danger }: { title: string; items: string[]; danger?: boolean }) =>
  items.length ? (
    <View className={cn('gap-2 border-[1.5px] border-dashed p-4', danger ? 'border-destructive' : 'border-border')}>
      <Eyebrow tone={danger ? 'danger' : 'muted'}>{title}</Eyebrow>
      <View className="gap-1.5">
        {items.map((item) => (
          <Text key={item} size="xs" tone="soft">
            {item}
          </Text>
        ))}
      </View>
    </View>
  ) : null;

// Что изменится в программе — порт PlanImportDiff фронта: только затронутые тренировки и упражнения, было → станет
export const PlanImportDiff = ({ report }: { report: ProgramImportReport }) => {
  const touched = report.complexes.filter((c) => c.status !== 'same');

  return (
    <View className="gap-4">
      <View className="gap-1.5">
        <Eyebrow>{`Программа «${report.programName}»`}</Eyebrow>
        <Poster size="md">{report.hasChanges ? summaryText(report) || 'изменится порядок' : 'Изменений нет'}</Poster>
      </View>
      <Lines title="Ошибки — пока они есть, применить нельзя" items={report.errors} danger />
      <Lines title="Обрати внимание" items={report.warnings} />
      {touched.map((complex, i) => {
        const rows = complex.exercises.filter((e) => e.status !== 'same');
        const untouched = complex.exercises.length - rows.length;
        return (
          <View key={`${complex.name}-${i}`} className="border-foreground gap-3 border-[1.5px] p-4">
            <View className="gap-1">
              <Eyebrow tone={complex.status === 'removed' ? 'danger' : 'primary'}>{COMPLEX_STATUS_LABEL[complex.status]}</Eyebrow>
              <Title size="sm">{complex.name}</Title>
            </View>
            {complex.changes.map((change) => (
              <Text key={change} size="xs" tone="soft">
                {change}
              </Text>
            ))}
            {rows.map((exercise, j) => (
              <View key={`${exercise.name}-${j}`} className="border-border gap-1 border-t pt-3">
                <View className="flex-row items-baseline justify-between gap-3">
                  <Text size="sm" className="min-w-0 flex-1">
                    {exercise.name}
                  </Text>
                  <Eyebrow size="sm" tone={exercise.status === 'removed' ? 'danger' : 'primary'}>
                    {EXERCISE_STATUS_LABEL[exercise.status]}
                  </Eyebrow>
                </View>
                {exercise.before ? (
                  <Text size="xs" tone="muted" className={cn(exercise.status !== 'removed' && 'line-through')}>
                    {exercise.before}
                  </Text>
                ) : null}
                {exercise.after ? <Text size="sm">{exercise.after}</Text> : null}
              </View>
            ))}
            {untouched > 0 && complex.status === 'changed' ? (
              <Text size="2xs" tone="muted">
                {`Остальные без изменений: ${untouched}`}
              </Text>
            ) : null}
          </View>
        );
      })}
    </View>
  );
};
