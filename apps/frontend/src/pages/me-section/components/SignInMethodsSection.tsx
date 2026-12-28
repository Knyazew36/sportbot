import { CheckIcon, LinkIcon, MessageCircleIcon, SendIcon } from 'lucide-react'

import {
  type Messenger,
  MESSENGER_LABEL,
  useCreateLinkCode,
  useLinkState,
  useSetNotify,
  useUnlink,
} from '@sportbot/api/entities/link'
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SheetSection } from '@/shared/ui/kit/SheetSection'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftExternalLink } from '@/shared/ui/kit/SoftExternalLink'
import { SoftFieldBox } from '@/shared/ui/kit/SoftField'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'
import { Text } from '@/shared/ui/kit/Typography'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'

import { MESSENGERS, NOTIFY_BOTH, NOTIFY_OPTIONS, UNLINK_KEY } from '../lib/sign-in-methods'
import { EmailRow } from './EmailRow'
import { OnlyMethodNote } from './OnlyMethodNote'

// Способы входа (frontend-tz, 13.7): почта, Telegram, MAX и куда слать вопросы
export const SignInMethodsSection = ({ title }: { title?: string }) => {
  const state = useLinkState()
  const code = useCreateLinkCode()
  const unlink = useUnlink()
  const notify = useSetNotify()

  return (
    <SoftSection title={title}>
      <QueryScreen
        query={state}
        className=''
      >
        {data => (
          <>
            <RowGroup>
              <EmailRow state={data} />
              {MESSENGERS.map(m => {
                const isLinked = data.linked.includes(m)
                return (
                  <Row
                    key={m}
                    icon={m === 'TELEGRAM' ? SendIcon : MessageCircleIcon}
                    title={MESSENGER_LABEL[m]}
                    meta={isLinked ? 'привязан' : 'не привязан'}
                    trail={
                      isLinked ? (
                        data.canUnlink[UNLINK_KEY[m]] ? (
                          <ConfirmAction
                            trigger={
                              <SoftButton
                                variant='ghost'
                                size='sm'
                              />
                            }
                            title={`Отвязать ${MESSENGER_LABEL[m]}?`}
                            description='Данные останутся в аккаунте. В этом мессенджере бот начнёт с нуля.'
                            confirmLabel='Отвязать'
                            onConfirm={() => unlink.mutateAsync(m)}
                          >
                            Отвязать
                          </ConfirmAction>
                        ) : (
                          <OnlyMethodNote />
                        )
                      ) : (
                        data.available.includes(m) && (
                          <SoftButton
                            variant='tonal'
                            size='sm'
                            disabled={code.isPending}
                            onClick={() => code.mutate(m)}
                          >
                            <LinkIcon aria-hidden />
                            Привязать
                          </SoftButton>
                        )
                      )
                    }
                  />
                )
              })}
            </RowGroup>
            {data.linked.length > 1 && (
              <SoftFieldBox
                label='Куда присылать напоминания'
                className='mt-2'
              >
                <SoftTabs
                  ariaLabel='Куда присылать напоминания'
                  options={NOTIFY_OPTIONS}
                  value={data.notify.length === 2 ? NOTIFY_BOTH : (data.notify[0] ?? '')}
                  onValueChange={v => notify.mutate(v === NOTIFY_BOTH ? MESSENGERS : [v as Messenger])}
                  stretch
                />
              </SoftFieldBox>
            )}
          </>
        )}
      </QueryScreen>

      {/* Привязка мессенджера подтверждается в боте по одноразовой ссылке (business-tz, 22.4) */}
      <Sheet
        open={code.data != null}
        onOpenChange={open => !open && code.reset()}
      >
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Привязать {code.data && MESSENGER_LABEL[code.data.channel]}</SheetTitle>
            <SheetDescription>
              Открой ссылку и нажми «Старт» у бота. Если в мессенджере уже есть аккаунт, бот предложит объединить данные.
            </SheetDescription>
          </SheetHeader>
          <SheetSection className='pb-6'>
            {code.data && (
              <SoftExternalLink
                href={code.data.url}
                variant='primary'
                size='lg'
              >
                Открыть {MESSENGER_LABEL[code.data.channel]}
              </SoftExternalLink>
            )}
            <Text
              size='xs'
              className='text-sb-ink/55 px-1'
            >
              Ссылка одноразовая и действует 15 минут.
            </Text>
            <SoftButton
              variant='tonal'
              onClick={() => {
                code.reset()
                void state.refetch()
              }}
            >
              <CheckIcon aria-hidden />
              Готово
            </SoftButton>
          </SheetSection>
        </SheetContent>
      </Sheet>
    </SoftSection>
  )
}
