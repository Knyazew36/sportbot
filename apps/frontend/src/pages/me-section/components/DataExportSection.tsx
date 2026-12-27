import { CopyIcon, DownloadIcon, SendIcon } from 'lucide-react'

import { useState } from 'react'

import { type StatsExportPeriod, useSendStatsExport, useStatsExport } from '@sportbot/api/entities/stats'
import { notifyError, notifySuccess } from '@/shared/lib/notify'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text } from '@/shared/ui/kit/Typography'

import { downloadText } from '../lib/download-text'
import { EXPORT_PERIODS } from '../lib/export-periods'

// Выгрузка для нейросети: история, итоги и блок плана одним текстом. Три способа забрать —
// во встроенном браузере мессенджера скачивание работает не везде
export const DataExportSection = ({ title }: { title?: string }) => {
  const [period, setPeriod] = useState<StatsExportPeriod>('3m')
  const file = useStatsExport(period)
  const send = useSendStatsExport()
  const ready = file.data && !file.isFetching ? file.data : null

  return (
    <SoftSection title={title}>
      <Tile className='flex flex-col gap-4'>
        <Text
          size='sm'
          className='text-sb-ink/70'
        >
          Тренировки с подходами и весами, прогресс, нагрузка по мышцам и текущий план. Отдай текст нейросети, попроси
          поправить план — и вставь её ответ в «Импорт плана» ниже.
        </Text>
        <SoftTabs
          ariaLabel='Период выгрузки'
          options={EXPORT_PERIODS}
          value={period}
          onValueChange={setPeriod}
          stretch
        />
        <KeyButton
          icon={CopyIcon}
          disabled={!ready}
          onClick={() => {
            if (!ready) return
            void navigator.clipboard.writeText(ready.text).then(notifySuccess('Текст скопирован'), notifyError)
          }}
        >
          {file.isError ? 'Не получилось собрать' : ready ? 'Скопировать текст' : 'Собираю…'}
        </KeyButton>
        <div className='grid grid-cols-2 gap-2'>
          <SoftButton
            variant='tonal'
            disabled={!ready}
            onClick={() => ready && downloadText(ready.fileName, ready.text)}
          >
            <DownloadIcon aria-hidden />
            Скачать
          </SoftButton>
          <SoftButton
            variant='tonal'
            disabled={send.isPending}
            onClick={() => send.mutate(period)}
          >
            <SendIcon aria-hidden />
            В чат файлом
          </SoftButton>
        </div>
      </Tile>
    </SoftSection>
  )
}
