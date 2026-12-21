import { CopyIcon, DownloadIcon, SendIcon } from 'lucide-react'

import { useState } from 'react'

import { type StatsExportPeriod, useSendStatsExport, useStatsExport } from '@sportbot/api/entities/stats'
import { notifyError, notifySuccess } from '@/shared/lib/notify'
import { ScreenSection } from '@/shared/ui/kit/ScreenSection'
import { Segmented } from '@/shared/ui/kit/Segmented'
import { Text } from '@/shared/ui/kit/Typography'
import { Button } from '@/shared/ui/shadcn/animate-ui/components/buttons/button'

import { downloadText } from '../lib/download-text'
import { EXPORT_PERIODS } from '../lib/export-periods'

// Выгрузка для нейросети: история, итоги и блок плана одним текстом. Три способа забрать —
// во встроенном браузере мессенджера скачивание работает не везде
export const DataExportSection = () => {
  const [period, setPeriod] = useState<StatsExportPeriod>('3m')
  const file = useStatsExport(period)
  const send = useSendStatsExport()
  const ready = file.data && !file.isFetching ? file.data : null

  return (
    <ScreenSection className='gap-4'>
      <Text
        size='sm'
        tone='soft'
      >
        Тренировки с подходами и весами, прогресс, нагрузка по мышцам и текущий план. Отдай текст нейросети, попроси
        поправить план — и вставь её ответ в «Импорт плана» ниже.
      </Text>
      <Segmented
        options={EXPORT_PERIODS}
        value={period}
        onValueChange={setPeriod}
        stretch
      />
      <div className='flex flex-col gap-3'>
        <Button
          size='lg'
          disabled={!ready}
          onClick={() => {
            if (!ready) return
            void navigator.clipboard.writeText(ready.text).then(notifySuccess('Текст скопирован'), notifyError)
          }}
        >
          <CopyIcon />
          {file.isError ? 'Не получилось собрать' : ready ? 'Скопировать текст' : 'Собираю…'}
        </Button>
        <div className='grid grid-cols-2 gap-3'>
          <Button
            variant='outline'
            disabled={!ready}
            onClick={() => ready && downloadText(ready.fileName, ready.text)}
          >
            <DownloadIcon />
            Скачать
          </Button>
          <Button
            variant='outline'
            disabled={send.isPending}
            onClick={() => send.mutate(period)}
          >
            <SendIcon />
            В чат файлом
          </Button>
        </div>
      </div>
    </ScreenSection>
  )
}
