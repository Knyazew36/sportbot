import { Linking, View } from 'react-native';
import { Check, ExternalLink, Link, MessageCircle, Send } from 'lucide-react-native';

import { useAppSettings } from '@sportbot/api/entities/app-settings';
import {
  type Messenger,
  MESSENGER_LABEL,
  useCreateLinkCode,
  useLinkState,
  useSetNotify,
  useUnlink,
} from '@sportbot/api/entities/link';

import { safeMessengerUrl } from '@/shared/lib/safe-url';
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftFieldBox } from '@/shared/ui/kit/SoftField';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { SoftTabs } from '@/shared/ui/kit/SoftTabs';
import { Text } from '@/shared/ui/kit/Typography';

import { MESSENGERS, NOTIFY_BOTH, NOTIFY_OPTIONS, UNLINK_KEY } from '../lib/sign-in-methods';
import { EmailRow } from './EmailRow';
import { OnlyMethodNote } from './OnlyMethodNote';

// Способы входа — порт pages/me-section/components/SignInMethodsSection.tsx: почта, Telegram, MAX и куда слать вопросы
export const SignInMethodsSection = ({ title }: { title?: string }) => {
  const state = useLinkState();
  const code = useCreateLinkCode();
  const unlink = useUnlink();
  const notify = useSetNotify();
  const showTelegram = useAppSettings().data?.showTelegram ?? false;

  return (
    <SoftSection title={title}>
      <SoftQueryState query={state} className="">
        {(data) => (
          <>
            <RowGroup>
              <EmailRow state={data} />
              {/* Скрытый Telegram виден только уже привязанному: иначе его не отвязать */}
              {MESSENGERS.filter((m) => m !== 'TELEGRAM' || showTelegram || data.linked.includes(m)).map((m) => {
                const isLinked = data.linked.includes(m);
                return (
                  <Row
                    key={m}
                    icon={m === 'TELEGRAM' ? Send : MessageCircle}
                    title={MESSENGER_LABEL[m]}
                    meta={isLinked ? 'привязан' : 'не привязан'}
                    trail={
                      isLinked ? (
                        data.canUnlink[UNLINK_KEY[m]] ? (
                          <ConfirmAction
                            trigger={<SoftButton variant="ghost" size="sm" />}
                            title={`Отвязать ${MESSENGER_LABEL[m]}?`}
                            description="Данные останутся в аккаунте. В этом мессенджере бот начнёт с нуля."
                            confirmLabel="Отвязать"
                            onConfirm={() => unlink.mutateAsync(m)}
                          >
                            Отвязать
                          </ConfirmAction>
                        ) : (
                          <OnlyMethodNote />
                        )
                      ) : data.available.includes(m) ? (
                        <SoftButton
                          variant="tonal"
                          size="sm"
                          icon={Link}
                          loading={code.isPending && code.variables === m}
                          disabled={code.isPending}
                          onPress={() => code.mutate(m)}
                        >
                          Привязать
                        </SoftButton>
                      ) : undefined
                    }
                  />
                );
              })}
            </RowGroup>
            {data.linked.length > 1 && (
              <SoftFieldBox label="Куда присылать напоминания" className="mt-2">
                <SoftTabs
                  ariaLabel="Куда присылать напоминания"
                  options={NOTIFY_OPTIONS}
                  value={data.notify.length === 2 ? NOTIFY_BOTH : (data.notify[0] ?? '')}
                  onValueChange={(v) => notify.mutate(v === NOTIFY_BOTH ? MESSENGERS : [v as Messenger])}
                  stretch
                />
              </SoftFieldBox>
            )}
          </>
        )}
      </SoftQueryState>

      {/* Привязка мессенджера подтверждается в боте по одноразовой ссылке (business-tz, 22.4) */}
      <Sheet
        open={code.data != null}
        onOpenChange={(open) => !open && code.reset()}
        title={`Привязать ${code.data ? MESSENGER_LABEL[code.data.channel] : ''}`}
        description="Открой ссылку и нажми «Старт» у бота. Если в мессенджере уже есть аккаунт, бот предложит объединить данные."
      >
        <View className="gap-3 pb-2">
          {code.data && (
            // Ссылка на бота — системой, а не встроенным браузером: так сразу откроется приложение мессенджера
            <SoftButton
              variant="primary"
              size="lg"
              icon={ExternalLink}
              onPress={() => {
                const url = safeMessengerUrl(code.data?.url);
                if (url) void Linking.openURL(url);
              }}
            >
              {`Открыть ${MESSENGER_LABEL[code.data.channel]}`}
            </SoftButton>
          )}
          <Text size="xs" className="text-sb-ink/55 px-1">
            Ссылка одноразовая и действует 15 минут.
          </Text>
          <SoftButton
            variant="tonal"
            icon={Check}
            onPress={() => {
              code.reset();
              void state.refetch();
            }}
          >
            Готово
          </SoftButton>
        </View>
      </Sheet>
    </SoftSection>
  );
};
