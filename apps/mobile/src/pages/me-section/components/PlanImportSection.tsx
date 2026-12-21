import { View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import * as Clipboard from 'expo-clipboard';
import { ClipboardPaste } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';

import { programImportSchema, type ProgramImportValues } from '@sportbot/api/entities/program';

import { ROUTES, routeHref } from '@/shared/config/routes';
import { Button } from '@/shared/ui/kit/Button';
import { ButtonLink } from '@/shared/ui/kit/ButtonLink';
import { Notice } from '@/shared/ui/kit/Notice';
import { ScreenSection } from '@/shared/ui/kit/ScreenSection';
import { TextField } from '@/shared/ui/kit/TextField';
import { Text } from '@/shared/ui/kit/Typography';

import { usePlanImportFlow } from '../model/use-plan-import-flow';
import { PlanImportDiff } from './PlanImportDiff';

// Импорт плана — порт PlanImportSection фронта: вставить ответ нейросети, посмотреть, что изменится,
// и только потом применить
export const PlanImportSection = () => {
  const flow = usePlanImportFlow();
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<ProgramImportValues>({
    resolver: zodResolver(programImportSchema),
    defaultValues: { text: '' },
  });
  const { report, done } = flow;

  return (
    <ScreenSection className="gap-4">
      <Text size="sm" tone="soft">
        Меняется только программа: подходы, повторы, целевые веса, состав и порядок. История тренировок остаётся как
        есть, а прежняя программа сохранится копией. Нужен интернет.
      </Text>
      <Controller
        control={control}
        name="text"
        render={({ field: { value, onChange, onBlur } }) => (
          <TextField
            label="Ответ нейросети или файл целиком"
            labelAction={
              <Button
                size="sm"
                variant="ghost"
                icon={ClipboardPaste}
                onPress={() =>
                  void Clipboard.getStringAsync().then((text) => setValue('text', text, { shouldValidate: true }))
                }
              >
                Вставить
              </Button>
            }
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            multiline
            textAlignVertical="top"
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="Текст с блоком плана sportbot.plan"
            className="h-40 py-3 text-[12px]"
            error={errors.text}
          />
        )}
      />
      <Button
        block
        variant={report ? 'outline' : 'default'}
        loading={flow.checking}
        onPress={() => void handleSubmit(({ text }) => flow.check(text))()}
      >
        {report ? 'Проверить заново' : 'Показать, что изменится'}
      </Button>
      {report ? (
        <>
          <PlanImportDiff report={report} />
          {report.hasChanges && !report.errors.length ? (
            <Button size="lg" block loading={flow.applying} onPress={() => void flow.apply()?.then(() => reset())}>
              Применить изменения
            </Button>
          ) : null}
        </>
      ) : null}
      {done ? (
        <Notice
          kicker="Готово"
          title="План обновлён"
          description={`Прежняя версия лежит в твоих программах копией «${done.programName} · до импорта». Не понравилось — сделай её активной.`}
        >
          <View className="gap-3">
            <ButtonLink block href={routeHref(ROUTES.PROGRAMS_MINE)}>
              Мои программы
            </ButtonLink>
          </View>
        </Notice>
      ) : null}
    </ScreenSection>
  );
};
