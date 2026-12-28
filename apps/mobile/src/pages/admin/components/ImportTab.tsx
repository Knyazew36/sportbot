import { View } from 'react-native';
import { Check, FileUp } from 'lucide-react-native';

import type { ImportReport } from '@sportbot/api/entities/admin';

import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { StatTiles } from '@/shared/ui/kit/StatTiles';
import { Text } from '@/shared/ui/kit/Typography';

import { useImportFlow } from '../model/use-import-flow';

const Report = ({ title, report }: { title: string; report: ImportReport }) => (
  <>
    <SoftSection title={title}>
      <StatTiles
        items={[
          { label: 'создать', value: report.create },
          { label: 'обновить', value: report.update },
          { label: 'ошибок', value: report.errors.length },
        ]}
      />
    </SoftSection>
    {report.errors.length > 0 ? (
      <SoftSection title="Ошибки по строкам" aside="эти записи пропущены">
        <RowGroup>
          {report.errors.map((e) => (
            <Row
              key={e}
              title={
                <Text size="sm" className="text-sb-danger">
                  {e}
                </Text>
              }
            />
          ))}
        </RowGroup>
      </SoftSection>
    ) : null}
  </>
);

// Импорт справочника файлом (frontend-tz, 14.6): сначала проверка с отчётом, потом применение
export const ImportTab = () => {
  const flow = useImportFlow();

  return (
    <>
      <View className="px-gutter gap-3">
        <Text size="sm" className="px-2 text-sb-ink/55">
          Файл с упражнениями, растяжками и шаблонами (JSON, как catalog.json). Повторный импорт обновляет записи по
          коду, дублей не создаёт.
        </Text>
        <SoftButton variant="tonal" size="lg" icon={FileUp} loading={flow.checking} onPress={() => void flow.pick()}>
          {flow.fileName ? 'Выбрать другой файл' : 'Выбрать файл импорта'}
        </SoftButton>
        {flow.fileName ? (
          <Text size="xs" className="px-2 text-sb-ink/55">
            {flow.fileName}
          </Text>
        ) : null}
      </View>

      {flow.applied ? (
        <Report title="Применено" report={flow.applied} />
      ) : flow.checked ? (
        <>
          <Report title="Проверка" report={flow.checked} />
          <View className="px-gutter">
            <KeyButton
              icon={Check}
              loading={flow.applying}
              disabled={flow.checked.create + flow.checked.update === 0}
              onPress={() => flow.apply()}
            >
              Применить
            </KeyButton>
          </View>
        </>
      ) : null}
    </>
  );
};
