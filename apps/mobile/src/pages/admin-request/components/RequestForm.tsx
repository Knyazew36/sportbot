import { View } from 'react-native';
import { Controller } from 'react-hook-form';
import { Check } from 'lucide-react-native';

import type { AdminRequest } from '@sportbot/api/entities/admin';

import { ChoiceGroup, ChoiceTile } from '@/shared/ui/kit/ChoiceTile';
import { ErrorText } from '@/shared/ui/kit/ErrorText';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftFieldBox, SoftInput } from '@/shared/ui/kit/SoftField';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { Text } from '@/shared/ui/kit/Typography';
import { CatalogRow } from '@/widgets/catalog/CatalogRow';
import { ExerciseSheet } from '@/widgets/exercise-sheet/ExerciseSheet';

import { OUTCOME_HINT, OUTCOMES } from '../lib/moderation';
import { useAdminRequestFlow } from '../model/use-admin-request-flow';
import { RequestEditFields } from './RequestEditFields';
import { RequestSummary } from './RequestSummary';

export const RequestForm = ({ request }: { request: AdminRequest }) => {
  const flow = useAdminRequestFlow(request);
  const { outcome, targetId, preview, form } = flow;
  const errors = form.formState.errors;
  const label = flow.resolved ? 'Заявка уже разобрана' : (OUTCOMES.find((o) => o.value === outcome)?.label ?? '');

  return (
    <>
      <RequestSummary request={request} />

      <SoftSection title="Похожие в справочнике" aside={request.similar.length > 0 ? 'возможный дубль' : undefined}>
        {request.similar.length === 0 ? (
          <Text size="sm" className="px-2 text-sb-ink/55">
            Похожих записей нет.
          </Text>
        ) : (
          <RowGroup>
            {request.similar.map((x) => (
              <CatalogRow
                key={x.id}
                name={x.name}
                imageUrl={null}
                meta="запись справочника"
                onPress={() => flow.setPreview(x)}
                selected={outcome === 'duplicate' && targetId === x.id}
                trail={
                  outcome === 'duplicate' ? (
                    <SoftButton
                      variant={targetId === x.id ? 'primary' : 'tonal'}
                      size="sm"
                      pressed={targetId === x.id}
                      onPress={() => flow.pickTarget(x.id)}
                    >
                      {targetId === x.id ? 'Выбрана' : 'Это она'}
                    </SoftButton>
                  ) : undefined
                }
              />
            ))}
          </RowGroup>
        )}
      </SoftSection>

      <ExerciseSheet
        online
        exercise={preview}
        kind={request.kind}
        onOpenChange={(open) => !open && flow.setPreview(null)}
        action={
          preview && (
            <SoftButton variant="primary" size="lg" disabled={flow.resolved} onPress={flow.pickPreview}>
              {outcome === 'duplicate' && targetId === preview.id ? 'Уже выбрана дублем' : 'Это она — дубль'}
            </SoftButton>
          )
        }
      />

      <SoftSection title="Исход">
        <Controller
          control={form.control}
          name="outcome"
          render={({ field }) => (
            <ChoiceGroup accessibilityLabel="Исход" columns={2}>
              {OUTCOMES.map((o) => (
                <ChoiceTile
                  key={o.value}
                  title={o.label}
                  selected={field.value === o.value}
                  onSelect={() => field.onChange(o.value)}
                  className="min-h-20"
                />
              ))}
            </ChoiceGroup>
          )}
        />
        <Text size="sm" className="px-2 text-sb-ink/70">
          {OUTCOME_HINT[outcome]}
        </Text>
        <ErrorText errors={errors.targetId} />
        <Controller
          control={form.control}
          name="reason"
          render={({ field }) => (
            <SoftFieldBox
              label={outcome === 'reject' ? 'Причина для автора' : 'Причина для автора, необязательно'}
              error={errors.reason?.message}
            >
              <SoftInput
                placeholder={
                  outcome === 'reject' ? 'Например: это самомассаж, а не растяжка' : 'Коротко, придёт сообщением от бота'
                }
                maxLength={200}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
              />
            </SoftFieldBox>
          )}
        />
      </SoftSection>

      {outcome === 'edit' ? <RequestEditFields request={request} form={form} /> : null}

      {/* Кнопка в конце формы: перед решением нужно пролистать присланное */}
      <View className="px-gutter">
        {outcome === 'reject' ? (
          <SoftButton
            variant="danger"
            size="lg"
            loading={flow.pending}
            disabled={flow.resolved}
            onPress={flow.submit}
          >
            {label}
          </SoftButton>
        ) : (
          <KeyButton icon={Check} loading={flow.pending} disabled={flow.resolved} onPress={flow.submit}>
            {label}
          </KeyButton>
        )}
      </View>
    </>
  );
};
