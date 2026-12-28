import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Check, Pencil, X } from 'lucide-react-native';

import { useApplyComplaint, useCloseComplaint, useComplaints } from '@sportbot/api/entities/admin';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { formatDate } from '@/shared/lib/format';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { Tag } from '@/shared/ui/kit/Tag';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';
import { SoftLoadMore } from '@/widgets/catalog/SoftLoadMore';

import { ProposalDiff } from './ProposalDiff';
import { RejectComplaintSheet } from './RejectComplaintSheet';

type Rejecting = { id: number; entryName: string; isProposal: boolean };

// Жалобы и правки описаний: текст или «было → стало», запись, «применить» / «исправлено» или «отклонить» с причиной
// (frontend-tz, 14.4)
export const ComplaintsTab = () => {
  const complaints = useComplaints();
  const close = useCloseComplaint();
  const apply = useApplyComplaint();
  const [rejecting, setRejecting] = useState<Rejecting | null>(null);
  const busy = close.isPending || apply.isPending;

  return (
    <View className="px-gutter gap-2">
      <SoftQueryState
        query={complaints}
        className=""
        isEmpty={(data) => !data.pages[0]?.items?.length}
        empty={{ title: 'Жалоб нет', description: 'Все разобраны.' }}
      >
        {(data) =>
          data.pages
            .flatMap((page) => page.items ?? [])
            .map((c) => {
              const isProposal = c.changes.length > 0;
              return (
                <Tile key={c.id} className="gap-3">
                  <View className="flex-row flex-wrap items-center gap-1.5">
                    <Tag>{c.kind === 'exercise' ? 'упражнение' : 'растяжка'}</Tag>
                    {isProposal ? <Tag tone="accent">правка</Tag> : null}
                    <Text size="xs" className="text-sb-ink/55">
                      {`${c.author ?? 'удалённый пользователь'}, ${formatDate(c.createdAt, 'd MMM')}`}
                    </Text>
                  </View>
                  <Title size="md" className="text-sb-ink">
                    {c.entryName}
                  </Title>
                  {isProposal ? <ProposalDiff changes={c.changes} alt={c.entryName} /> : null}
                  {c.text ? (
                    <View className="bg-sb-ink/6 rounded-inner px-3 py-2">
                      <Text className="text-sb-ink">{c.text}</Text>
                    </View>
                  ) : null}
                  <View className="flex-row gap-2">
                    <SoftButton
                      variant="primary"
                      icon={Check}
                      className="flex-1"
                      disabled={busy}
                      onPress={() => (isProposal ? apply.mutate(c.id) : close.mutate({ id: c.id, status: 'RESOLVED' }))}
                    >
                      {isProposal ? 'Применить' : 'Исправлено'}
                    </SoftButton>
                    {c.entryId != null ? (
                      <SoftButton
                        variant="tonal"
                        size="icon"
                        icon={Pencil}
                        accessibilityLabel="Править запись"
                        onPress={() =>
                          router.push(routeHref(ROUTES.ADMIN_CATALOG_ITEM, { kind: c.kind, itemId: c.entryId! }))
                        }
                      />
                    ) : null}
                    <SoftButton
                      variant="danger"
                      size="icon"
                      icon={X}
                      accessibilityLabel={isProposal ? 'Отклонить правку' : 'Отклонить жалобу'}
                      disabled={busy}
                      onPress={() => setRejecting({ id: c.id, entryName: c.entryName, isProposal })}
                    />
                  </View>
                </Tile>
              );
            })
        }
      </SoftQueryState>
      <SoftLoadMore query={complaints} />
      <RejectComplaintSheet complaint={rejecting} onClose={() => setRejecting(null)} />
    </View>
  );
};
