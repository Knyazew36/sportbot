import { View } from 'react-native';
import { Controller, useForm, useWatch } from 'react-hook-form';

import { useApproveProgramTag, useRejectProgramTag, useReplaceProgramTag } from '@sportbot/api/entities/admin';
import type { ProgramTag, ProgramTagGroup } from '@sportbot/api/entities/program';

import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftSelectField } from '@/shared/ui/kit/SoftSelectField';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text } from '@/shared/ui/kit/Typography';

type PendingTagRowProps = {
  tag: ProgramTag;
  /** Группа тега: из её тегов справочника выбирают замену */
  group: ProgramTagGroup | undefined;
};

// Свой тег автора: в справочник, заменить на тег той же группы (дубль «Зал»/«зал») или отклонить
export const PendingTagRow = ({ tag, group }: PendingTagRowProps) => {
  const approve = useApproveProgramTag();
  const replace = useReplaceProgramTag();
  const reject = useRejectProgramTag();
  const busy = approve.isPending || replace.isPending || reject.isPending;
  const options = (group?.tags ?? []).map((t) => ({ value: String(t.id), label: t.name }));
  const { control, handleSubmit } = useForm<{ targetId: string }>({ defaultValues: { targetId: '' } });
  const targetId = useWatch({ control, name: 'targetId' });

  return (
    <Tile className="gap-3">
      <View className="gap-1">
        <Text size="xs" className="text-sb-ink/55">
          {group?.name ?? 'Группа'}
        </Text>
        <Text size="lg" medium className="text-sb-ink">
          {tag.name}
        </Text>
      </View>
      <View className="flex-row gap-2">
        <SoftButton variant="primary" className="flex-1" disabled={busy} onPress={() => approve.mutate(tag.id)}>
          В справочник
        </SoftButton>
        <SoftButton variant="tonal" className="flex-1" disabled={busy} onPress={() => reject.mutate(tag.id)}>
          Отклонить
        </SoftButton>
      </View>
      {options.length > 0 ? (
        <View className="gap-2">
          <Controller
            control={control}
            name="targetId"
            render={({ field }) => (
              <SoftSelectField
                options={options}
                value={field.value}
                onValueChange={field.onChange}
                placeholder="Заменить на…"
                ariaLabel={`Заменить тег «${tag.name}»`}
              />
            )}
          />
          <SoftButton
            variant="tonal"
            disabled={busy || !targetId}
            onPress={() => void handleSubmit((v) => replace.mutate({ tagId: tag.id, targetId: Number(v.targetId) }))()}
          >
            Заменить
          </SoftButton>
        </View>
      ) : null}
    </Tile>
  );
};
