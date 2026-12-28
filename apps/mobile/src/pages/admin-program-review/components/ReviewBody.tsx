import { useState } from 'react';
import { View } from 'react-native';

import type { ProgramReview } from '@sportbot/api/entities/admin';
import { complexLetter, planText, useAllTagGroups } from '@sportbot/api/entities/program';

import { PUBLICATION_STATUS } from '@/features/publish-program/publication-status';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { StatusFromMeta } from '@/shared/ui/kit/StatusBadge';
import { Tag } from '@/shared/ui/kit/Tag';
import { Tile } from '@/shared/ui/kit/Tile';
import { Poster, Text, Title } from '@/shared/ui/kit/Typography';
import { ExerciseSheet } from '@/widgets/exercise-sheet/ExerciseSheet';

import { PendingTagRow } from './PendingTagRow';

// Было → стало: у опубликованной программы в каталоге висит одобренный текст, автор прислал новый
const TextChange = ({ label, before, after }: { label: string; before: string | null; after: string | null }) =>
  before === after ? null : (
    <Tile className="gap-2">
      <Text size="xs" className="text-sb-ink/55">
        {label}
      </Text>
      <Text className="text-sb-ink/55 line-through">{before || 'пусто'}</Text>
      <View className="bg-sb-tint rounded-inner px-3 py-2">
        <Text className="text-sb-ink">{after || 'пусто'}</Text>
      </View>
    </Tile>
  );

export const ReviewBody = ({ review: r, onRemove }: { review: ProgramReview; onRemove: () => void }) => {
  const groups = useAllTagGroups();
  const approved = r.tags.filter((t) => t.isApproved);
  const pending = r.tags.filter((t) => !t.isApproved);
  const editing = r.publication === 'PUBLISHED' && r.textPending;
  const [opened, setOpened] = useState<{ id: number; name: string } | null>(null);

  return (
    <>
      <View className="px-gutter gap-3">
        <View className="gap-2 px-2">
          <StatusFromMeta meta={PUBLICATION_STATUS[r.publication]} />
          <Title size="2xl" accessibilityRole="header" className="text-sb-ink">
            {r.name}
          </Title>
          <Text size="sm" className="text-sb-ink/55">
            {r.author ?? 'удалённый пользователь'}
          </Text>
          {approved.length > 0 ? (
            <View className="flex-row flex-wrap gap-1.5">
              {approved.map((t) => (
                <Tag key={t.id}>{t.name}</Tag>
              ))}
            </View>
          ) : null}
        </View>
        {editing ? (
          <>
            <TextChange label="Название" before={r.publishedName} after={r.name} />
            <TextChange label="Описание" before={r.publishedDescription} after={r.description} />
          </>
        ) : r.description ? (
          <Tile>
            <Text className="text-sb-ink">{r.description}</Text>
          </Tile>
        ) : null}
      </View>

      {pending.length > 0 ? (
        <SoftSection title="Свои теги автора" aside="реши до публикации">
          {pending.map((t) => (
            <PendingTagRow key={t.id} tag={t} group={groups.data?.find((g) => g.id === t.groupId)} />
          ))}
        </SoftSection>
      ) : null}

      {r.complexes.map((c, i) => (
        <SoftSection key={c.id} title={c.name} aside={`тренировка ${complexLetter(i)}`}>
          <RowGroup>
            {c.exercises.map((e) => (
              <Row
                key={e.id}
                title={e.name}
                chevron={false}
                onPress={() => setOpened({ id: e.exerciseId, name: e.name })}
                meta={e.draft ? `${e.muscles}. Не проверено, заявка — во вкладке заявок` : e.muscles}
                trail={
                  <Poster size="sm" className="text-sb-ink">
                    {planText(e.sets, e.repsMin, e.repsMax, e.measure)}
                  </Poster>
                }
              />
            ))}
          </RowGroup>
        </SoftSection>
      ))}

      {/* У опубликованной «Удалить» в футере, в очереди футер занят решением */}
      {r.publication !== 'PUBLISHED' ? (
        <View className="px-gutter">
          <SoftButton variant="danger" onPress={onRemove}>
            Удалить программу
          </SoftButton>
        </View>
      ) : null}

      {/* С сервера: черновиков автора в базе телефона админа нет */}
      <ExerciseSheet online exercise={opened} onOpenChange={(open) => !open && setOpened(null)} />
    </>
  );
};
