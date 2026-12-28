import { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { useApproveProgramReview, useProgramReview } from '@sportbot/api/entities/admin';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftStickyFooter } from '@/shared/ui/kit/SoftStickyFooter';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';

import { type ProgramRejectMode, RejectProgramSheet } from './components/RejectProgramSheet';
import { ReviewBody } from './components/ReviewBody';

// Проверка программы пользователя перед каталогом: текст, теги, состав. Одобрить, отклонить с причиной или снять
const AdminProgramReviewPage = () => {
  const programId = Number(useLocalSearchParams<{ programId: string }>().programId);
  const back = routeHref(ROUTES.ADMIN, { tab: 'programs' });
  const review = useProgramReview(programId);
  const approve = useApproveProgramReview();
  const [rejecting, setRejecting] = useState<ProgramRejectMode | null>(null);
  const r = review.data;
  const done = () => {
    if (router.canGoBack()) router.back();
    else router.replace(back);
  };
  const hasPendingTags = !!r?.tags.some((t) => !t.isApproved);

  return (
    <Screen
      fullscreen
      header={
        <SoftTopBar
          backTo={back}
          title={r?.name ?? 'Программа'}
          subtitle={r?.publication === 'PUBLISHED' && !r.textPending ? 'в каталоге' : 'на проверке'}
        />
      }
      footer={
        r && (r.textPending || r.publication === 'PUBLISHED') ? (
          <SoftStickyFooter>
            <View className="flex-row gap-2">
              {r.textPending ? (
                <>
                  <SoftButton variant="tonal" size="lg" className="flex-1" onPress={() => setRejecting('reject')}>
                    Отклонить
                  </SoftButton>
                  <SoftButton
                    variant="primary"
                    size="lg"
                    className="flex-1"
                    loading={approve.isPending}
                    // Свои теги автора решаются до публикации: сервер иначе откажет
                    disabled={hasPendingTags}
                    onPress={() => approve.mutate(r.id, { onSuccess: done })}
                  >
                    Опубликовать
                  </SoftButton>
                </>
              ) : (
                <>
                  <SoftButton variant="tonal" size="lg" className="flex-1 px-3" onPress={() => setRejecting('takeDown')}>
                    Снять из каталога
                  </SoftButton>
                  <SoftButton variant="danger" size="lg" className="flex-1" onPress={() => setRejecting('remove')}>
                    Удалить
                  </SoftButton>
                </>
              )}
            </View>
          </SoftStickyFooter>
        ) : undefined
      }
      className="gap-6 pt-4"
    >
      <SoftQueryState query={review}>
        {(data) => <ReviewBody review={data} onRemove={() => setRejecting('remove')} />}
      </SoftQueryState>
      {r ? <RejectProgramSheet program={r} mode={rejecting} onClose={() => setRejecting(null)} onDone={done} /> : null}
    </Screen>
  );
};

export default AdminProgramReviewPage;
