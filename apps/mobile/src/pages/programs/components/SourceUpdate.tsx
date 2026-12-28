import { RefreshCw } from 'lucide-react-native';

import { type ProgramListItem } from '@sportbot/api/entities/program';
import { useDismissProgramUpdate, useResyncProgram } from '@/shared/local/entities/program';

import { useOnlineAction } from '@/shared/lib/hooks/use-online-action';
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';
import { Icon } from '@/shared/ui/kit/Icon';
import { QuestionTile } from '@/shared/ui/kit/QuestionTile';
import { SoftButton } from '@/shared/ui/kit/SoftButton';

// Друг или каталог поменяли исходную программу: обновление перезапишет свои правки, история останется
// (frontend-tz, 10.4). «Не сейчас» прячет плитку до следующей правки источника
export const SourceUpdate = ({ program }: { program: ProgramListItem }) => {
  const resync = useResyncProgram();
  const dismiss = useDismissProgramUpdate();
  const net = useOnlineAction();

  return (
    <QuestionTile
      className="mx-gutter"
      title={program.fromTemplate ? 'Шаблон обновился' : `${program.fromFriend} обновил программу`}
      description={
        program.fromTemplate
          ? `«${program.name}» в каталоге изменилась. Можно забрать новую версию себе.`
          : `«${program.name}» у друга изменилась. Можно забрать новую версию себе.`
      }
    >
      <ConfirmAction
        trigger={
          <SoftButton
            variant="primary"
            size="sm"
            accessibilityLabel={net.label('Обновить у себя')}
            disabled={net.disabled}
          />
        }
        title="Обновить у себя?"
        description="Твои правки в этой программе заменятся новой версией. История тренировок и весов сохранится."
        confirmLabel="Обновить"
        confirmVariant="default"
        onConfirm={() => resync.mutateAsync(program.id)}
      >
        <Icon as={net.icon(RefreshCw) ?? RefreshCw} className="size-4 text-sb-paper" />
        Обновить у себя
      </ConfirmAction>
      <SoftButton size="sm" disabled={dismiss.isPending || net.disabled} onPress={() => dismiss.mutate(program.id)}>
        Не сейчас
      </SoftButton>
    </QuestionTile>
  );
};
