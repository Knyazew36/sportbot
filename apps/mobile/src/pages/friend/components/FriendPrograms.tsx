import { useState } from 'react';
import { pluralize } from '@front-cmdt/utils/pluralize';
import { Check, ClipboardList, Copy } from 'lucide-react-native';

import { type FriendProfile, useCopyFriendProgram } from '@sportbot/api/entities/social';

import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { ProgramPreviewSheet } from '@/widgets/program-preview/ProgramPreviewSheet';

// Программы друга с «Себе»: копия ложится в мои программы, состав можно посмотреть в шторке
export const FriendPrograms = ({ friend }: { friend: FriendProfile }) => {
  const copy = useCopyFriendProgram();
  const [copied, setCopied] = useState<number[]>([]);
  // Программа, чей состав открыт в шторке
  const [preview, setPreview] = useState<number | null>(null);

  // Одна кнопка и в строке, и в шторке: «У тебя» после копирования видно в обоих местах
  const copyButton = (programId: number, large?: boolean) => {
    const isCopied = copied.includes(programId);
    return (
      <SoftButton
        variant={isCopied ? 'success' : large ? 'primary' : 'tonal'}
        size={large ? 'lg' : 'sm'}
        icon={isCopied ? Check : Copy}
        disabled={isCopied || copy.isPending}
        onPress={() => copy.mutate(programId, { onSuccess: () => setCopied((ids) => [...ids, programId]) })}
      >
        {isCopied ? 'У тебя' : 'Себе'}
      </SoftButton>
    );
  };

  return (
    <>
      {friend.programs.length > 0 && (
        <SoftSection
          title="Программы"
          aside="можно забрать себе"
          note={`Копия живёт у тебя в программах с пометкой «от ${friend.displayName}». Если друг её обновит — предложим обновить и у тебя.`}
        >
          <RowGroup>
            {friend.programs.map((p) => (
              // Вся строка открывает состав, «Себе» нажимается отдельно
              <Row
                key={p.id}
                icon={ClipboardList}
                title={p.name}
                meta={[pluralize(p.complexCount, ['тренировка', 'тренировки', 'тренировок']), p.active && 'активная']
                  .filter(Boolean)
                  .join(', ')}
                onPress={() => setPreview(p.id)}
                trail={copyButton(p.id)}
              />
            ))}
          </RowGroup>
        </SoftSection>
      )}

      <ProgramPreviewSheet
        program={friend.programs.find((p) => p.id === preview) ?? null}
        onOpenChange={(open) => !open && setPreview(null)}
        note={`Копия появится у тебя в программах с пометкой «от ${friend.displayName}».`}
        action={preview != null && copyButton(preview, true)}
      />
    </>
  );
};
