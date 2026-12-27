import { RENDER_FORMAT_IDS, RENDER_FORMATS, renderEstimateSec, type RenderFormat } from '@sportbot/render-contract'
import { CheckIcon, ClockIcon, DownloadIcon, LoaderIcon, SendIcon } from 'lucide-react'

import { cn } from '@/shared/lib/utils'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text, Title } from '@/shared/ui/kit/Typography'

import type { RenderSlot } from './useRenderVideo'

type Props = {
  /** Длина ролика, с: от неё зависит, сколько делается файл */
  seconds: number
  /** Показывать «В чат»: бот умеет прислать файл на этой площадке. По умолчанию — да */
  chat?: boolean
  slotOf: (format: RenderFormat) => RenderSlot
  /** Заказать файл: экран проверяет форму и заказывает с её значениями */
  onOrder: (format: RenderFormat) => void
  onDownload: (slot: RenderSlot) => void
  onSendToChat: (format: RenderFormat) => void
}

const Spinner = () => <LoaderIcon className='animate-spin' />

export const FileButton = ({
  slot,
  onOrder,
  onDownload,
}: {
  slot: RenderSlot
  onOrder: () => void
  onDownload: () => void
}) => {
  if (slot.file === 'pending')
    return (
      <SoftButton
        size='md'
        variant='tonal'
        disabled
      >
        <Spinner />
        Готовим…
      </SoftButton>
    )
  if (slot.file === 'ready')
    return (
      <SoftButton
        size='md'
        variant='success'
        onClick={onDownload}
      >
        <DownloadIcon />
        Скачать
      </SoftButton>
    )
  return (
    <SoftButton
      size='md'
      variant='primary'
      onClick={onOrder}
    >
      {slot.file === 'failed' ? 'Ещё раз' : 'Сделать файл'}
    </SoftButton>
  )
}

// Ждём — кнопка заблокирована: повторное нажатие не поставит вторую задачу и не пришлёт файл дважды
export const ChatButton = ({ slot, onSend }: { slot: RenderSlot; onSend: () => void }) => {
  if (slot.chat === 'waiting')
    return (
      <SoftButton
        size='md'
        variant='tonal'
        disabled
      >
        <Spinner />
        {slot.file === 'ready' ? 'Отправляем…' : 'Пришлём, как будет готов'}
      </SoftButton>
    )
  if (slot.chat === 'sent')
    return (
      <SoftButton
        size='md'
        variant='tonal'
        disabled
      >
        <CheckIcon />В чате
      </SoftButton>
    )
  return (
    <SoftButton
      size='md'
      variant='tonal'
      disabled={slot.file === 'pending' && slot.chat === 'idle' && !slot.job}
      onClick={onSend}
    >
      <SendIcon />
      {slot.chat === 'failed' ? 'В чат ещё раз' : 'В чат'}
    </SoftButton>
  )
}

// Форматы ролика — общие для всех видео: у каждого — где им пользоваться, файл на скачивание и отправка ботом в чат.
// Один формат на всех не годится: прозрачность Android видит, а iPhone — нет
// Готовый файл выделяем рамкой, как выбранное в приложении
export const RenderFormatList = ({
  seconds,
  chat = true,
  slotOf,
  onOrder,
  onDownload,
  onSendToChat,
}: Props) => (
  <ul className='flex flex-col gap-2'>
    {RENDER_FORMAT_IDS.map(format => {
      const spec = RENDER_FORMATS[format]
      const slot = slotOf(format)
      const ready = slot.file === 'ready'
      return (
        <li key={format}>
          <Tile className={cn('flex flex-col gap-2 border-2', ready ? 'border-sb-blue' : 'border-transparent')}>
            <div className='flex flex-col gap-0.5'>
              <Title
                as='h3'
                size='md'
              >
                {spec.label}
              </Title>
              {spec.badge && (
                <Text
                  size='xs'
                  className='text-sb-blue font-medium'
                >
                  {spec.badge}
                </Text>
              )}
            </div>
            <Text
              size='sm'
              className='text-sb-ink/55'
            >
              {spec.hint}
            </Text>
            {!ready && (
              <Text
                size='sm'
                className='flex items-center gap-1.5'
              >
                <ClockIcon className='size-3.5 shrink-0' />
                Сделаем примерно за {renderEstimateSec(format, seconds)} с
              </Text>
            )}
            {slot.error && (
              <Text
                size='sm'
                className='text-sb-danger'
              >
                {slot.error}
              </Text>
            )}
            <div className='flex flex-wrap gap-2'>
              <FileButton
                slot={slot}
                onOrder={() => onOrder(format)}
                onDownload={() => onDownload(slot)}
              />
              {chat && spec.chat && (
                <ChatButton
                  slot={slot}
                  onSend={() => onSendToChat(format)}
                />
              )}
            </div>
          </Tile>
        </li>
      )
    })}
  </ul>
)
