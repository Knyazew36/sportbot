import { useState } from 'react';
import { CopyPlus } from 'lucide-react-native';

import { useCopyComplex, usePrograms } from '@/shared/local/entities/program';

import { useOnlineAction } from '@/shared/lib/hooks/use-online-action';
import { SoftButton } from '@/shared/ui/kit/SoftButton';

import { CopyTargetSheet } from './CopyTargetSheet';

type CopyComplexButtonProps = {
  complexId: number;
  /** Программа открыта по ссылке «Поделиться» — сервер пускает к ней только с токеном */
  shareToken?: string;
  /** После успешной копии — например, закрыть шторку */
  onDone?: () => void;
};

// Одна тренировка чужой (или своей) программы — в конец выбранной своей программы. Порт features/copy-complex.
// Программа одна — копируем сразу; несколько — выбор в шторке поверх
export const CopyComplexButton = ({ complexId, shareToken, onDone }: CopyComplexButtonProps) => {
  const copy = useCopyComplex();
  const programs = usePrograms();
  const [choosing, setChoosing] = useState(false);
  const net = useOnlineAction();
  const list = programs.data ?? [];

  const copyTo = (programId?: number) =>
    copy.mutate(
      { complexId, shareToken, programId },
      {
        onSuccess: () => {
          setChoosing(false);
          onDone?.();
        },
      },
    );

  return (
    <>
      <SoftButton
        variant="primary"
        size="lg"
        icon={net.icon(CopyPlus)}
        accessibilityLabel={net.label('Скопировать к себе')}
        loading={copy.isPending}
        disabled={programs.isPending || net.disabled}
        // Одна программа (или ни одной — сервер подскажет) — выбирать не из чего
        onPress={() => (list.length > 1 ? setChoosing(true) : copyTo(list[0]?.id))}
      >
        Скопировать к себе
      </SoftButton>
      <CopyTargetSheet open={choosing} onOpenChange={setChoosing} programs={list} pending={copy.isPending} onPick={copyTo} />
    </>
  );
};
