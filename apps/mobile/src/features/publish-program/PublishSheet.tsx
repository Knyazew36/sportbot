import { View } from 'react-native';
import { Share2 } from 'lucide-react-native';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { OWN_TAGS_MAX, type Program, type ProgramTagGroup, publishProgramSchema, type PublishProgramValues, useAllTagGroups } from '@sportbot/api/entities/program';
import { usePublishProgram } from '@/shared/local/entities/program';

import { applyFieldErrors } from '@/shared/lib/form';
import { useOnlineAction } from '@/shared/lib/hooks/use-online-action';
import { ErrorText } from '@/shared/ui/kit/ErrorText';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftFieldBox, SoftLabel, SoftTextarea } from '@/shared/ui/kit/SoftField';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { Text } from '@/shared/ui/kit/Typography';

import { TagChipsField } from './TagChipsField';

type PublishSheetProps = {
  program: Program;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

type PublishFormProps = {
  program: Program;
  groups: ProgramTagGroup[];
  onDone: () => void;
};

const PublishForm = ({ program, groups, onDone }: PublishFormProps) => {
  const publish = usePublishProgram();
  const net = useOnlineAction();
  const submitLabel = program.publication === 'PUBLISHED' ? 'Сохранить' : 'Отправить на проверку';
  // Свои теги автора, ещё не одобренные, встают в поле своей группы рядом с тегами справочника
  const pending = program.tags.filter((t) => !t.isApproved);
  const rows = groups.map((g) => ({ ...g, tags: [...g.tags, ...pending.filter((t) => t.groupId === g.id)] }));
  const schema = publishProgramSchema(rows.map((g) => ({ id: g.id, name: g.name, tagIds: g.tags.map((t) => t.id) })));

  const {
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitted },
  } = useForm<PublishProgramValues>({
    resolver: zodResolver(schema),
    defaultValues: { description: program.description ?? '', tagIds: program.tags.map((t) => t.id), newTags: [] },
  });
  const [tagIds, newTags] = useWatch({ control, name: ['tagIds', 'newTags'] });
  const pendingIds = new Set(pending.map((t) => t.id));
  const ownLeft = OWN_TAGS_MAX - tagIds.filter((id) => pendingIds.has(id)).length - newTags.length;

  const submit = handleSubmit((values) =>
    publish
      .mutateAsync({ id: program.id, ...values })
      .then(onDone)
      .catch((error) => applyFieldErrors(error, setError)),
  );

  return (
    <View className="gap-5 pb-2">
      <SoftFieldBox label="Описание" error={errors.description?.message}>
        <Controller
          control={control}
          name="description"
          render={({ field }) => (
            <SoftTextarea
              value={field.value ?? ''}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              placeholder="Для кого программа, сколько раз в неделю и что нужно из инвентаря"
              maxLength={1000}
            />
          )}
        />
      </SoftFieldBox>

      {rows.map((g) => {
        const own = new Set(g.tags.map((t) => t.id));
        return (
          <View key={g.id} className="gap-2">
            <SoftLabel>{g.name}</SoftLabel>
            <Controller
              control={control}
              name="tagIds"
              render={({ field }) => (
                // Каждая группа правит только свои теги и свои новые, остальные остаются как были
                <TagChipsField
                  group={g}
                  tagIds={field.value.filter((id) => own.has(id))}
                  newNames={newTags.filter((t) => t.groupId === g.id).map((t) => t.name)}
                  ownLeft={ownLeft}
                  invalid={!!errors.tagIds}
                  onChange={(next) => {
                    field.onChange([...field.value.filter((id) => !own.has(id)), ...next.tagIds]);
                    setValue(
                      'newTags',
                      [
                        ...newTags.filter((t) => t.groupId !== g.id),
                        ...next.newNames.map((name) => ({ groupId: g.id, name })),
                      ],
                      { shouldValidate: isSubmitted },
                    );
                  }}
                />
              )}
            />
          </View>
        );
      })}
      <ErrorText errors={[errors.tagIds, errors.newTags]} />
      <Text size="sm" className="text-sb-ink/55">
        Нет нужного тега — впиши свой и нажми «Готово» или запятую. Своих тегов — до {OWN_TAGS_MAX}, они с пунктиром: их
        проверит администратор и может заменить на похожий из списка.
      </Text>

      <SoftButton
        variant="primary"
        size="lg"
        icon={net.icon(Share2)}
        accessibilityLabel={net.label(submitLabel)}
        loading={publish.isPending}
        disabled={net.disabled}
        onPress={() => void submit()}
      >
        {submitLabel}
      </SoftButton>
    </View>
  );
};

// Форма публикации поверх обычной программы — порт features/publish-program/PublishSheet.tsx:
// создание остаётся коротким, описание и теги нужны только каталогу
export const PublishSheet = ({ program, open, onOpenChange }: PublishSheetProps) => {
  const groups = useAllTagGroups();
  return (
    <Sheet
      fullHeight
      open={open}
      onOpenChange={onOpenChange}
      title={program.publication === 'PUBLISHED' ? 'Публикация' : 'Опубликовать в каталог'}
      description={
        program.publication === 'PUBLISHED'
          ? 'Теги меняются сразу. Новое название или описание появится в каталоге после проверки.'
          : 'Программу увидят все в «Программах пользователей» и смогут взять себе. Сначала её проверит администратор.'
      }
    >
      {/* Поля по краям уже даёт шторка */}
      {open && (
        <SoftQueryState query={groups} className="">
          {(list) => <PublishForm program={program} groups={list} onDone={() => onOpenChange(false)} />}
        </SoftQueryState>
      )}
    </Sheet>
  );
};
