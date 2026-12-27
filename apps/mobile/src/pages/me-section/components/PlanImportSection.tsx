import { View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import * as Clipboard from 'expo-clipboard';
import { Check, ClipboardPaste, SearchCheck } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';

import { programImportSchema, type ProgramImportValues } from '@sportbot/api/entities/program';

import { ROUTES, routeHref } from '@/shared/config/routes';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { SoftButton, SoftLink } from '@/shared/ui/kit/SoftButton';
import { SoftFieldContext } from '@/shared/ui/kit/soft-field';
import { SoftLabel, SoftTextarea } from '@/shared/ui/kit/SoftField';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text, Title } from '@/shared/ui/kit/Typography';

import { usePlanImportFlow } from '../model/use-plan-import-flow';
import { PlanImportDiff } from './PlanImportDiff';

const LABEL = 'Ответ нейросети или файл целиком';

// Импорт плана — порт PlanImportSection фронта: вставить ответ нейросети, посмотреть, что изменится,
// и только потом применить
export const PlanImportSection = ({ title }: { title?: string }) => {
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
  const check = () => void handleSubmit(({ text }) => flow.check(text))();
  const checkLabel = report ? 'Проверить заново' : 'Показать, что изменится';

  return (
    <SoftSection
      title={title}
      note="Меняется только программа: подходы, повторы, целевые веса, состав и порядок. История тренировок остаётся как есть, а прежняя программа сохранится копией. Нужен интернет."
    >
      <View className="gap-2">
        {/* Подпись с действием в одной строке: SoftFieldBox такого не умеет */}
        <View className="flex-row items-center justify-between gap-2">
          <SoftLabel className="min-w-0 flex-1">{LABEL}</SoftLabel>
          <SoftButton
            variant="ghost"
            size="sm"
            icon={ClipboardPaste}
            onPress={() =>
              void Clipboard.getStringAsync().then((text) => setValue('text', text, { shouldValidate: true }))
            }
          >
            Вставить
          </SoftButton>
        </View>
        <SoftFieldContext.Provider value={{ label: LABEL, invalid: !!errors.text }}>
          <Controller
            control={control}
            name="text"
            render={({ field: { value, onChange, onBlur } }) => (
              <SoftTextarea
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="Текст с блоком плана sportbot.plan"
                className="h-40"
              />
            )}
          />
        </SoftFieldContext.Provider>
        {errors.text?.message ? (
          <Text size="xs" accessibilityRole="alert" className="text-sb-danger px-1">
            {errors.text.message}
          </Text>
        ) : null}
      </View>
      {report ? (
        <SoftButton variant="tonal" loading={flow.checking} onPress={check}>
          {checkLabel}
        </SoftButton>
      ) : (
        <KeyButton icon={SearchCheck} loading={flow.checking} onPress={check}>
          {checkLabel}
        </KeyButton>
      )}
      {report ? (
        <>
          <PlanImportDiff report={report} />
          {report.hasChanges && !report.errors.length ? (
            <KeyButton icon={Check} loading={flow.applying} onPress={() => void flow.apply()?.then(() => reset())}>
              Применить изменения
            </KeyButton>
          ) : null}
        </>
      ) : null}
      {done ? (
        <Tile tone="accent" className="gap-3">
          <Title size="lg">План обновлён</Title>
          <Text size="sm">
            {`Прежняя версия лежит в твоих программах копией «${done.programName} · до импорта». Не понравилось — сделай её активной.`}
          </Text>
          <SoftLink variant="primary" to={routeHref(ROUTES.PROGRAMS_MINE)}>
            Мои программы
          </SoftLink>
        </Tile>
      ) : null}
    </SoftSection>
  );
};
