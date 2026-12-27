import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Pencil, Trash2 } from 'lucide-react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';

import { isPublishable, type Program, type ProgramListItem } from '@sportbot/api/entities/program';
import { useActivateProgram, useDeleteProgram, useProgram } from '@/shared/local/entities/program';

import { PUBLICATION_STATUS } from '@/features/publish-program/publication-status';
import { PublishSheet } from '@/features/publish-program/PublishSheet';
import { ShowOthers } from '@/features/publish-program/ShowOthers';
import { useIsGuest } from '@/shared/api';
import { routeHref, ROUTES } from '@/shared/config/routes';
import { WORKOUT_FORMS } from '@/shared/lib/plural-forms';
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';
import { Icon } from '@/shared/ui/kit/Icon';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { StatusFromMeta } from '@/shared/ui/kit/StatusBadge';
import { Text } from '@/shared/ui/kit/Typography';
import { ProgramPreviewSheet } from '@/widgets/program-preview/ProgramPreviewSheet';

type MyProgramsProps = {
  programs: ProgramListItem[];
  /** Кнопка удаления у каждой строки */
  deletable?: boolean;
};

// Свои программы списком — порт pages/programs-mine/components/MyPrograms.tsx: строка открывает состав в шторке, оттуда — в редактор;
// неактивную включают одним нажатием, активная отмечена подписью
export const MyPrograms = ({ programs, deletable }: MyProgramsProps) => {
  const activate = useActivateProgram();
  // Каталог и ссылка другу — серверные: гостю их не предлагаем
  const guest = useIsGuest();
  // Строка пропадает из списка на глазах — тост лишний
  const remove = useDeleteProgram({ silent: true });
  const [openedId, setOpenedId] = useState<number | null>(null);
  const opened = useProgram(openedId ?? undefined);
  // Форма публикации открывается вместо шторки состава, а не поверх неё
  const [publishing, setPublishing] = useState<Program | null>(null);
  // Копии шаблона или чужой программы публиковать нельзя — у них в шторке только «Редактировать»
  const publishable = !guest && opened.data && isPublishable(opened.data) ? opened.data : null;
  const openedItem = programs.find((p) => p.id === openedId);
  if (!programs.length) return null;

  return (
    <View className="px-gutter">
      <RowGroup>
        {programs.map((p) => {
          const source = p.fromFriend ? `от ${p.fromFriend}` : p.fromTemplate ? 'из каталога' : null;
          return (
            // Вся строка открывает шторку; «Сделать активной» и удаление нажимаются отдельно от строки
            <Row
              key={p.id}
              title={p.name}
              meta={[pluralize(p.complexCount, WORKOUT_FORMS), source].filter(Boolean).join(', ')}
              onPress={() => setOpenedId(p.id)}
              // Удаление — справа по центру строки, на месте шеврона: под текстом оно висело в углу рядом с ним
              trail={
                deletable ? (
                  <ConfirmAction
                    trigger={<SoftButton variant="danger" size="icon-sm" accessibilityLabel={`Удалить «${p.name}»`} />}
                    title="Удалить программу?"
                    description={`«${p.name}» и её тренировки пропадут. История тренировок сохранится.`}
                    confirmLabel="Удалить"
                    onConfirm={() => remove.mutateAsync(p.id)}
                  >
                    <Icon as={Trash2} className="size-4 text-sb-danger" />
                  </ConfirmAction>
                ) : undefined
              }
              chevron={!deletable}
            >
              {p.active ? (
                <Text size="xs" className="font-sans-bold text-sb-blue">
                  активная
                </Text>
              ) : (
                <SoftButton size="sm" disabled={activate.isPending} onPress={() => activate.mutate(p.id)}>
                  Сделать активной
                </SoftButton>
              )}
            </Row>
          );
        })}
      </RowGroup>
      <ProgramPreviewSheet
        // Пока состав грузится, шапку берём из строки списка — шторка открывается сразу
        program={openedItem ? (opened.data ?? { name: openedItem.name, complexes: [] }) : null}
        loading={opened.isPending}
        onOpenChange={(open) => !open && setOpenedId(null)}
        note={
          publishable ? (
            <View className="gap-2">
              <StatusFromMeta meta={PUBLICATION_STATUS[publishable.publication]} />
              {publishable.rejectReason ? <Text className="text-sb-danger">Причина: {publishable.rejectReason}</Text> : null}
            </View>
          ) : undefined
        }
        action={
          openedId != null ? (
            <View className="gap-2">
              <SoftButton
                size="lg"
                iconRight={Pencil}
                // Шторка рисуется поверх стека — закрываем её до перехода
                onPress={() => {
                  setOpenedId(null);
                  router.push(routeHref(ROUTES.PROGRAM, { programId: openedId }));
                }}
              >
                Редактировать
              </SoftButton>
              {!guest && opened.data && (
                <ShowOthers
                  program={opened.data}
                  size="lg"
                  onPublish={() => {
                    setPublishing(opened.data);
                    setOpenedId(null);
                  }}
                />
              )}
            </View>
          ) : undefined
        }
      />
      {publishing && <PublishSheet program={publishing} open onOpenChange={(open) => !open && setPublishing(null)} />}
    </View>
  );
};
