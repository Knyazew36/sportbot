import { CheckIcon } from 'lucide-react'

import { useState } from 'react'

import { type ImportReport, useImportApply, useImportCheck } from '@sportbot/api/entities/admin'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { Rise } from '@/shared/ui/kit/Reveal'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftFileDrop } from '@/shared/ui/kit/SoftFileDrop'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { StatTiles } from '@/shared/ui/kit/StatTiles'
import { Text } from '@/shared/ui/kit/Typography'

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
    {report.errors.length > 0 && (
      <SoftSection
        title='Ошибки по строкам'
        aside='эти записи пропущены'
      >
        <RowGroup>
          {report.errors.map(e => (
            <Row
              key={e}
              title={
                <Text
                  as='span'
                  size='sm'
                  tone='danger'
                >
                  {e}
                </Text>
              }
            />
          ))}
        </RowGroup>
      </SoftSection>
    )}
  </>
)

// Импорт справочника файлом (frontend-tz, 14.6): сначала проверка с отчётом, потом применение
export const ImportTab = () => {
  const [file, setFile] = useState<File | null>(null)
  const check = useImportCheck()
  const apply = useImportApply()

  const pick = (next: File) => {
    setFile(next)
    apply.reset()
    check.mutate(next)
  }

  return (
    <>
      <Rise className='px-gutter flex flex-col gap-3'>
        <Text
          size='sm'
          className='text-sb-ink/55 px-2'
        >
          Файл с упражнениями, растяжками и шаблонами. Повторный импорт обновляет записи по коду, дублей не создаёт.
        </Text>
        <SoftFileDrop
          accept='.json,application/json'
          title={file ? 'Выбрать другой файл' : 'Выбрать файл импорта'}
          hint={file ? file.name : 'JSON, как catalog.json'}
          onFile={pick}
        />
      </Rise>

      {apply.data ? (
        <Report
          title='Применено'
          report={apply.data}
        />
      ) : (
        check.data &&
        file && (
          <>
            <Report
              title='Проверка'
              report={check.data}
            />
            <Rise className='px-gutter'>
              <KeyButton
                icon={CheckIcon}
                disabled={apply.isPending || check.data.create + check.data.update === 0}
                onClick={() => apply.mutate(file)}
              >
                Применить
              </KeyButton>
            </Rise>
          </>
        )
      )}
    </>
  )
}
