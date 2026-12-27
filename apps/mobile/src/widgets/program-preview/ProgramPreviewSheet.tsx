import type { ReactNode } from 'react';
import { View } from 'react-native';

import { type ProgramComplex } from '@sportbot/api/entities/program';

import { Sheet } from '@/shared/ui/kit/Sheet';
import { SkeletonRows } from '@/shared/ui/kit/Skeleton';
import { Text } from '@/shared/ui/kit/Typography';

import { ComplexSection } from './ComplexSection';

export type PreviewProgram = {
  name: string;
  description?: string | null;
  complexes: ProgramComplex[];
};

type ProgramPreviewSheetProps = {
  program: PreviewProgram | null;
  onOpenChange: (open: boolean) => void;
  note?: ReactNode;
  action?: ReactNode;
  /** Состав ещё грузится: шторка уже открыта по строке списка, комплексы подъедут */
  loading?: boolean;
};

// Состав программы без ухода с экрана — порт widgets/program-preview/ProgramPreviewSheet.tsx: шаблон на шаге
// онбординга, программа друга в его профиле. Данные приносит вызывающий — шторка ничего не запрашивает
export const ProgramPreviewSheet = ({ program, onOpenChange, note, action, loading }: ProgramPreviewSheetProps) => (
  <Sheet
    fullHeight
    open={program != null}
    onOpenChange={onOpenChange}
    title={program?.name ?? 'Программа'}
    description={program?.description || 'Тренировки идут по очереди, по кругу.'}
    footer={action}
  >
    <View className="gap-6 pb-2">
      {loading && <SkeletonRows rows={4} />}
      {!loading && program && program.complexes.length === 0 && (
        <Text className="px-1 text-sb-ink/55">Тренировок пока нет.</Text>
      )}
      {program?.complexes.map((c, i) => <ComplexSection key={c.id} complex={c} index={i} />)}
      {typeof note === 'string' ? (
        <Text size="xs" className="px-1 text-sb-ink/55">
          {note}
        </Text>
      ) : note ? (
        <View className="px-1">{note}</View>
      ) : null}
    </View>
  </Sheet>
);
