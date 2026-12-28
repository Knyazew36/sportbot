import { useState } from 'react';
import { View } from 'react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';
import { Globe, Pencil } from 'lucide-react-native';

import { isPublishable, type Program, publishLabel } from '@sportbot/api/entities/program';
import { useUnpublishProgram } from '@/shared/local/entities/program';

import { PUBLICATION_STATUS } from '@/features/publish-program/publication-status';
import { PublishSheet } from '@/features/publish-program/PublishSheet';
import { useOnlineAction } from '@/shared/lib/hooks/use-online-action';
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { StatusFromMeta } from '@/shared/ui/kit/StatusBadge';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';

// Публикация своей программы в «Программы пользователей». Копии чужих программ публиковать нельзя —
// каталог наполнился бы клонами оригинала, поэтому у них блока нет
export const PublishBlock = ({ program: p }: { program: Program }) => {
  const [open, setOpen] = useState(false);
  const unpublish = useUnpublishProgram();
  const net = useOnlineAction();
  if (!isPublishable(p)) return null;

  const listed = p.publication === 'PENDING' || p.publication === 'PUBLISHED';

  return (
    <Tile className="mx-gutter gap-3">
      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <Title size="lg" accessibilityRole="header">
          Каталог
        </Title>
        <StatusFromMeta meta={PUBLICATION_STATUS[p.publication]} />
      </View>

      {p.publication === 'DRAFT' && (
        <Text className="text-sb-ink/70">Поделись программой: её увидят все в «Программах пользователей» и смогут взять себе.</Text>
      )}
      {p.publication === 'PENDING' && (
        <Text className="text-sb-ink/70">Администратор проверит программу — ответ придёт в бот.</Text>
      )}
      {p.publication === 'PUBLISHED' && (
        <Text className="text-sb-ink/70">
          Взяли себе: {pluralize(p.addedCount, ['раз', 'раза', 'раз'])}. Правки упражнений сразу видны в каталоге.
        </Text>
      )}
      {p.publication === 'PUBLISHED' && p.textPending && (
        <Text className="text-sb-ink/70">Новое название или описание на проверке — в каталоге пока прежнее.</Text>
      )}
      {p.rejectReason && <Text className="text-sb-danger">Причина: {p.rejectReason}</Text>}

      <SoftButton
        // Уже отправленную только правят — это не выход наружу
        variant={listed ? 'outline' : 'primary'}
        icon={net.icon(listed ? Pencil : Globe)}
        accessibilityLabel={net.label(publishLabel(p.publication))}
        disabled={net.disabled}
        onPress={() => setOpen(true)}
      >
        {publishLabel(p.publication)}
      </SoftButton>

      {listed && (
        <ConfirmAction
          trigger={
            <SoftButton
              variant="ghost"
              icon={net.icon()}
              accessibilityLabel={net.label('Снять с публикации')}
              disabled={net.disabled}
            />
          }
          title="Снять с публикации?"
          description="Программа пропадёт из каталога. У тех, кто её уже взял, копии останутся."
          confirmLabel="Снять"
          confirmVariant="default"
          onConfirm={() => unpublish.mutateAsync(p.id)}
        >
          Снять с публикации
        </ConfirmAction>
      )}

      <PublishSheet program={p} open={open} onOpenChange={setOpen} />
    </Tile>
  );
};
