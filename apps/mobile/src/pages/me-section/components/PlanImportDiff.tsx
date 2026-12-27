import { View } from 'react-native';

import type { ProgramImportReport } from '@sportbot/api/entities/program';

import { cn } from '@/shared/lib/utils';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';

import { COMPLEX_STATUS_LABEL, EXERCISE_STATUS_LABEL, summaryText } from '../lib/import-labels';

const Lines = ({ title, items, danger }: { title: string; items: string[]; danger?: boolean }) =>
  items.length ? (
    <Tile className={cn('gap-2', danger && 'bg-sb-danger/10')}>
      <Title size="sm" className={danger ? 'text-sb-danger' : undefined}>
        {title}
      </Title>
      {items.map((item) => (
        <Text key={item} size="xs" className="text-sb-ink/70">
          {item}
        </Text>
      ))}
    </Tile>
  ) : null;

// Что изменится в программе — порт PlanImportDiff фронта: только затронутые тренировки и упражнения, было → станет
export const PlanImportDiff = ({ report }: { report: ProgramImportReport }) => {
  const touched = report.complexes.filter((c) => c.status !== 'same');

  return (
    <View className="gap-2">
      <View className="gap-1 px-2 py-2">
        <Text size="xs" className="text-sb-ink/55">{`Программа «${report.programName}»`}</Text>
        <Title size="lg">{report.hasChanges ? summaryText(report) || 'изменится порядок' : 'Изменений нет'}</Title>
      </View>
      <Lines title="Ошибки — пока они есть, применить нельзя" items={report.errors} danger />
      <Lines title="Обрати внимание" items={report.warnings} />
      {touched.map((complex, i) => {
        const rows = complex.exercises.filter((e) => e.status !== 'same');
        const untouched = complex.exercises.length - rows.length;
        return (
          <Tile key={`${complex.name}-${i}`} className="gap-3">
            <View className="gap-1">
              <Title size="sm">{complex.name}</Title>
              <Text size="xs" className={complex.status === 'removed' ? 'text-sb-danger' : 'text-sb-blue'}>
                {COMPLEX_STATUS_LABEL[complex.status]}
              </Text>
            </View>
            {complex.changes.map((change) => (
              <Text key={change} size="xs" className="text-sb-ink/70">
                {change}
              </Text>
            ))}
            {rows.map((exercise, j) => (
              <View key={`${exercise.name}-${j}`} className="gap-1 pt-1">
                <View className="bg-sb-ink/10 mb-2 h-px" />
                <View className="flex-row items-baseline justify-between gap-3">
                  <Text size="sm" medium className="min-w-0 flex-1">
                    {exercise.name}
                  </Text>
                  <Text size="2xs" className={exercise.status === 'removed' ? 'text-sb-danger' : 'text-sb-blue'}>
                    {EXERCISE_STATUS_LABEL[exercise.status]}
                  </Text>
                </View>
                {exercise.before ? (
                  <Text size="xs" className={cn('text-sb-ink/55', exercise.status !== 'removed' && 'line-through')}>
                    {exercise.before}
                  </Text>
                ) : null}
                {exercise.after ? <Text size="sm">{exercise.after}</Text> : null}
              </View>
            ))}
            {untouched > 0 && complex.status === 'changed' ? (
              <Text size="2xs" className="text-sb-ink/55">
                {`Остальные без изменений: ${untouched}`}
              </Text>
            ) : null}
          </Tile>
        );
      })}
    </View>
  );
};
