import { View } from 'react-native';

import { pluralize } from '@front-cmdt/utils/pluralize';
import { count } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { ImageDown, RefreshCw } from 'lucide-react-native';

import { useIsGuest } from '@/shared/api';
import { type LocalDb, META_KEYS, useLocalDb, useMetaValue } from '@/shared/db';
import { exercises, stretches } from '@/shared/db/schema';
import { formatDateTime } from '@/shared/lib/format';
import { EXERCISE_FORMS, STRETCH_FORMS } from '@/shared/lib/plural-forms';
import { runSync, useSyncStatus } from '@/shared/sync';
import { clearIssues } from '@/shared/sync/apply-push';
import { useWorkoutSync } from '@/shared/local/entities/workout';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';

import { ISSUES_SHOWN, parseIssues, SYNC_PHASE_LABEL } from '../model/offline';
import { useOfflineMedia } from '@/features/download-catalog-media/useOfflineMedia';

const SyncBlock = ({ db }: { db: LocalDb }) => {
  const status = useSyncStatus();
  const syncedAt = useMetaValue(db, META_KEYS.syncedAt);
  const issuesRaw = useMetaValue(db, META_KEYS.issues);
  const issues = parseIssues(issuesRaw);
  const { pending } = useWorkoutSync();

  return (
    <>
      <Tile className="gap-3">
        <View className="gap-1.5">
          <Text size="xs" className="text-sb-ink/55">
            {SYNC_PHASE_LABEL[status.phase]}
          </Text>
          <Title size="lg">{syncedAt ? 'Данные на телефоне' : 'Ещё не скачано'}</Title>
          <Text size="sm" className="text-sb-ink/70">
            {[
              syncedAt ? `Последний обмен — ${formatDateTime(syncedAt)}` : 'Нужен интернет для первой загрузки',
              pending ? `Ждут отправки: ${pending}` : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </Text>
          {status.phase === 'error' && status.error ? (
            <Text size="sm" className="text-sb-danger">
              {status.error}
            </Text>
          ) : null}
        </View>
        <SoftButton variant="tonal" icon={RefreshCw} loading={status.phase === 'syncing'} onPress={() => void runSync(db)}>
          Обновить
        </SoftButton>
      </Tile>
      {issues.length ? (
        <Tile className="gap-3">
          <View className="gap-1.5">
            <Text size="xs" className="text-sb-danger">
              не применилось
            </Text>
            <Title size="md">{`Сервер не принял: ${issues.length}`}</Title>
            <Text size="sm" className="text-sb-ink/70">
              {issues
                .slice(0, ISSUES_SHOWN)
                .map((i) => i.reason)
                .join('\n')}
            </Text>
          </View>
          <SoftButton variant="tonal" onPress={() => clearIssues(db)}>
            Понятно
          </SoftButton>
        </Tile>
      ) : null}
    </>
  );
};

const MediaBlock = ({ db }: { db: LocalDb }) => {
  const mediaAt = useMetaValue(db, META_KEYS.mediaAt);
  const { data: exerciseCount } = useLiveQuery(db.select({ n: count() }).from(exercises));
  const { data: stretchCount } = useLiveQuery(db.select({ n: count() }).from(stretches));
  const { progress, start, cancel } = useOfflineMedia(db);
  const empty = !exerciseCount[0]?.n;

  return (
    <Tile className="gap-3">
      <Text size="sm" className="text-sb-ink/70">
        {empty
          ? 'Справочник появится после первой синхронизации.'
          : `В справочнике ${pluralize(exerciseCount[0]?.n ?? 0, EXERCISE_FORMS)} и ${pluralize(stretchCount[0]?.n ?? 0, STRETCH_FORMS)}. ${
              mediaAt ? `Картинки скачаны ${formatDateTime(mediaAt)}.` : 'Картинки без сети не покажутся, пока их не скачать.'
            }`}
      </Text>
      {progress ? (
        <View className="gap-2">
          <Text size="sm" style={{ fontVariant: ['tabular-nums'] }}>
            Скачано {progress.done} из {progress.total}
          </Text>
          <SoftButton variant="tonal" onPress={cancel}>
            Остановить
          </SoftButton>
        </View>
      ) : (
        <SoftButton variant="tonal" icon={ImageDown} disabled={empty} onPress={start}>
          {mediaAt ? 'Докачать картинки' : 'Скачать картинки справочника'}
        </SoftButton>
      )}
    </Tile>
  );
};

// Офлайн-режим: что лежит на телефоне, когда был обмен с сервером, картинки справочника для зала без сети
export const OfflineSection = ({ title }: { title?: string }) => {
  const db = useLocalDb();
  const guest = useIsGuest();

  return (
    <SoftSection title={title}>
      {db ? (
        <>
          {guest ? (
            <Tile className="gap-1.5">
              <Title size="lg">Всё на телефоне</Title>
              <Text size="sm" className="text-sb-ink/70">
                Без аккаунта обмена с сервером нет. Картинки для зала скачать можно.
              </Text>
            </Tile>
          ) : (
            <SyncBlock db={db} />
          )}
          <MediaBlock db={db} />
        </>
      ) : (
        <Text size="sm" className="text-sb-ink/55 px-2">
          Локальная база ещё открывается.
        </Text>
      )}
    </SoftSection>
  );
};
