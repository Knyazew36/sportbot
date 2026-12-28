import { useState } from 'react';
import { View } from 'react-native';
import { Pencil, Plus, Trash2 } from 'lucide-react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';

import {
  type AdminProgramTag,
  type AdminProgramTagGroup,
  useDeleteProgramTag,
  useDeleteProgramTagGroup,
  useProgramTagGroups,
  useReorderProgramTagGroups,
  useReorderProgramTags,
} from '@sportbot/api/entities/admin';

import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { Text, Title } from '@/shared/ui/kit/Typography';

import { moved } from '../lib/moved';
import { OrderButtons } from './OrderButtons';
import { TagForm } from './TagForm';
import { TagGroupForm } from './TagGroupForm';

type Editing = { kind: 'tag'; tag?: AdminProgramTag } | { kind: 'group'; group?: AdminProgramTagGroup } | null;

const sheetTitle = (editing: Editing) => {
  if (editing?.kind === 'tag') return editing.tag ? 'Тег' : 'Новый тег';
  return editing?.group ? 'Группа тегов' : 'Новая группа';
};

// Теги шаблонов по группам: каждая группа — ряд чипов в каталоге и на шаге программы онбординга.
// Порядок групп здесь — порядок рядов, порядок тегов в группе — порядок чипов
export const ProgramTagsBlock = () => {
  const groups = useProgramTagGroups();
  const reorderGroups = useReorderProgramTagGroups();
  const reorderTags = useReorderProgramTags();
  const removeGroup = useDeleteProgramTagGroup();
  const removeTag = useDeleteProgramTag();
  const [editing, setEditing] = useState<Editing>(null);

  return (
    <View className="gap-3">
      <View className="flex-row items-center justify-between gap-3">
        <Text size="xs" className="min-w-0 flex-1 px-2 text-sb-ink/55">
          {`Групп тегов: ${groups.data?.length ?? '—'}`}
        </Text>
        <SoftButton variant="tonal" size="sm" icon={Plus} onPress={() => setEditing({ kind: 'group' })}>
          Группа
        </SoftButton>
        <SoftButton
          variant="tonal"
          size="sm"
          icon={Plus}
          disabled={!groups.data?.length}
          onPress={() => setEditing({ kind: 'tag' })}
        >
          Тег
        </SoftButton>
      </View>
      <SoftQueryState
        query={groups}
        className=""
        isEmpty={(list) => list.length === 0}
        empty={{
          title: 'Групп нет',
          description: 'Добавь «Где занимаешься» с тегами «Дом» и «Зал» — пользователи смогут подбирать шаблоны.',
        }}
      >
        {(list) =>
          list.map((g, gi) => (
            <RowGroup key={g.id}>
              {/* Первая строка плитки — сама группа, под ней её теги */}
              <Row
                title={
                  <Title size="md" className="text-sb-ink">
                    {g.name}
                  </Title>
                }
                meta={`${g.code}, ${pluralize(g.tags.length, ['тег', 'тега', 'тегов'])}`}
              >
                <View className="flex-row flex-wrap gap-2">
                  <OrderButtons
                    label={g.name}
                    index={gi}
                    count={list.length}
                    pending={reorderGroups.isPending}
                    onMove={(shift) => reorderGroups.mutate(moved(list.map((x) => x.id), gi, shift))}
                  />
                  <SoftButton
                    variant="tonal"
                    size="icon"
                    icon={Pencil}
                    accessibilityLabel={`Изменить группу: ${g.name}`}
                    onPress={() => setEditing({ kind: 'group', group: g })}
                  />
                  <ConfirmAction
                    trigger={
                      <SoftButton variant="danger" size="icon" icon={Trash2} accessibilityLabel={`Удалить группу: ${g.name}`} />
                    }
                    title={`Удалить группу «${g.name}»?`}
                    description="Удалить можно только пустую группу: сначала перенеси или удали её теги."
                    confirmLabel="Удалить"
                    onConfirm={() => removeGroup.mutateAsync(g.id)}
                  >
                    {null}
                  </ConfirmAction>
                </View>
              </Row>
              {g.tags.map((t, i) => (
                <Row
                  key={t.id}
                  title={t.name}
                  meta={`${t.code}, ${pluralize(t.templateCount, ['шаблон', 'шаблона', 'шаблонов'])}`}
                >
                  <View className="flex-row flex-wrap gap-2">
                    <OrderButtons
                      label={t.name}
                      index={i}
                      count={g.tags.length}
                      pending={reorderTags.isPending}
                      onMove={(shift) => reorderTags.mutate(moved(g.tags.map((x) => x.id), i, shift))}
                    />
                    <SoftButton
                      variant="tonal"
                      size="icon"
                      icon={Pencil}
                      accessibilityLabel={`Изменить: ${t.name}`}
                      onPress={() => setEditing({ kind: 'tag', tag: t })}
                    />
                    <ConfirmAction
                      trigger={
                        <SoftButton variant="danger" size="icon" icon={Trash2} accessibilityLabel={`Удалить: ${t.name}`} />
                      }
                      title={`Удалить тег «${t.name}»?`}
                      description="Он пропадёт с шаблонов и из чипов. Сами шаблоны останутся."
                      confirmLabel="Удалить"
                      onConfirm={() => removeTag.mutateAsync(t.id)}
                    >
                      {null}
                    </ConfirmAction>
                  </View>
                </Row>
              ))}
            </RowGroup>
          ))
        }
      </SoftQueryState>

      <Sheet
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
        title={sheetTitle(editing)}
        description={
          editing?.kind === 'tag'
            ? 'Название видят пользователи на чипе, код нужен для импорта файлом.'
            : 'Группа — ряд чипов в каталоге: «Где», «Уровень», «Цель». Код попадает в ссылку фильтра.'
        }
      >
        {editing?.kind === 'tag' ? (
          <TagForm
            key={editing.tag?.id ?? 'new'}
            tag={editing.tag}
            groups={groups.data ?? []}
            onDone={() => setEditing(null)}
          />
        ) : null}
        {editing?.kind === 'group' ? (
          <TagGroupForm key={editing.group?.id ?? 'new'} group={editing.group} onDone={() => setEditing(null)} />
        ) : null}
      </Sheet>
    </View>
  );
};
