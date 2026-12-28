import { useState } from 'react';
import { router } from 'expo-router';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  type AdminRequest,
  moderationSchema,
  type ModerationValues,
  useApproveRequest,
  useDuplicateRequest,
  useRejectRequest,
} from '@sportbot/api/entities/admin';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { applyFieldErrors } from '@/shared/lib/form';

/** Форма исхода заявки: похожая запись в шторке, выбор дубля и отправка нужной мутацией */
export const useAdminRequestFlow = (request: AdminRequest) => {
  const approve = useApproveRequest();
  const duplicate = useDuplicateRequest();
  const reject = useRejectRequest();
  const entry = request.entry;
  // Похожая запись в шторке: сравнить с заявкой, не уходя с экрана
  const [preview, setPreview] = useState<AdminRequest['similar'][number] | null>(null);
  const form = useForm<ModerationValues>({
    resolver: zodResolver(moderationSchema),
    defaultValues: {
      outcome: 'approve',
      reason: '',
      targetId: null,
      name: entry?.name ?? '',
      text: entry?.text ?? '',
      imagePath: null,
      equipment: null,
      weightMode: null,
      jointIds: [],
    },
  });
  const [outcome, targetId] = useWatch({ control: form.control, name: ['outcome', 'targetId'] });

  const pickTarget = (id: number) => form.setValue('targetId', id, { shouldValidate: true });

  const back = () => {
    if (router.canGoBack()) router.back();
    else router.replace(routeHref(ROUTES.ADMIN, { tab: 'moderation' }));
  };

  const submit = form.handleSubmit((v) => {
    const reason = v.reason || undefined;
    const request$ =
      v.outcome === 'reject'
        ? reject.mutateAsync({ id: request.id, reason: v.reason })
        : v.outcome === 'duplicate'
          ? duplicate.mutateAsync({ id: request.id, targetId: v.targetId!, reason })
          : approve.mutateAsync({
              id: request.id,
              reason,
              ...(v.outcome === 'edit' && {
                name: v.name !== entry?.name ? v.name : undefined,
                text: v.text || undefined,
                imagePath: v.imagePath ?? undefined,
                equipment: v.equipment ?? undefined,
                weightMode: v.weightMode ?? undefined,
                jointIds: v.jointIds,
              }),
            });
    return request$.then(back).catch((error) => applyFieldErrors(error, form.setError));
  });

  return {
    form,
    outcome,
    targetId,
    preview,
    setPreview,
    pickTarget,
    pickPreview: () => {
      if (!preview) return;
      form.setValue('outcome', 'duplicate');
      pickTarget(preview.id);
      setPreview(null);
    },
    submit: () => void submit(),
    pending: approve.isPending || duplicate.isPending || reject.isPending,
    resolved: request.outcome !== 'PENDING',
  };
};
