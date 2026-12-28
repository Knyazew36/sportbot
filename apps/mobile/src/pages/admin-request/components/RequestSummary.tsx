import type { ReactNode } from 'react';
import { View } from 'react-native';

import type { AdminRequest } from '@sportbot/api/entities/admin';

import { SoftMistakeList, SoftStepList } from '@/shared/ui/kit/SoftStepList';
import { Tag } from '@/shared/ui/kit/Tag';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';

const Fact = ({ label, children }: { label: string; children: ReactNode }) => (
  <View className="gap-1">
    <Text size="xs" className="text-sb-ink/55">
      {label}
    </Text>
    {children}
  </View>
);

const Empty = ({ children }: { children: string }) => <Text className="text-sb-ink/55">{children}</Text>;

// Что прислал автор: всё, что попадёт в справочник при одобрении
export const RequestSummary = ({ request }: { request: AdminRequest }) => {
  const entry = request.entry;

  return (
    <View className="px-gutter gap-3">
      <View className="gap-3 px-2">
        <Tag>{request.kind === 'exercise' ? 'упражнение' : 'растяжка'}</Tag>
        <Title size="2xl" accessibilityRole="header" className="text-sb-ink">
          {entry?.name ?? 'Запись удалена'}
        </Title>
      </View>
      {entry ? (
        <Tile className="gap-4">
          <Fact label="Мышцы">
            <Text className="text-sb-ink">
              {entry.primaryMuscles.join(', ')}
              {entry.secondaryMuscles.length > 0 ? (
                <Text className="text-sb-ink/55">{`, помогают: ${entry.secondaryMuscles.join(', ')}`}</Text>
              ) : null}
            </Text>
          </Fact>
          {entry.holdSeconds != null ? (
            <Fact label="Удержание">
              <Text className="text-sb-ink">{`${entry.holdSeconds} с${entry.perSide ? ', на каждую сторону' : ''}`}</Text>
            </Fact>
          ) : null}
          <Fact label="Описание">
            {entry.text ? <Text className="text-sb-ink">{entry.text}</Text> : <Empty>не заполнено</Empty>}
          </Fact>
          {entry.steps.length > 0 ? (
            <Fact label="Шаги">
              <SoftStepList items={entry.steps} />
            </Fact>
          ) : null}
          {entry.mistakes.length > 0 ? (
            <Fact label="Ошибки">
              <SoftMistakeList items={entry.mistakes} />
            </Fact>
          ) : null}
          <Fact label="Видео">
            {entry.videoUrl ? (
              <Text numberOfLines={1} selectable className="text-sb-ink">
                {entry.videoUrl}
              </Text>
            ) : (
              <Empty>нет</Empty>
            )}
          </Fact>
        </Tile>
      ) : null}
    </View>
  );
};
