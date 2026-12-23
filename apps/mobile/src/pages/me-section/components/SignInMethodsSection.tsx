import { Linking, View } from 'react-native';
import { Link } from 'lucide-react-native';

import {
  type Messenger,
  MESSENGER_LABEL,
  useCreateLinkCode,
  useLinkState,
  useSetNotify,
  useUnlink,
} from '@sportbot/api/entities/link';

import { safeMessengerUrl } from '@/shared/lib/safe-url';
import { Button } from '@/shared/ui/kit/Button';
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction';
import { List, ListRow } from '@/shared/ui/kit/ListRow';
import { QueryState } from '@/shared/ui/kit/QueryState';
import { ScreenSection } from '@/shared/ui/kit/ScreenSection';
import { Segmented } from '@/shared/ui/kit/Segmented';
import { Sheet } from '@/shared/ui/kit/Sheet';
import { Text } from '@/shared/ui/kit/Typography';

import { MESSENGERS, NOTIFY_BOTH, NOTIFY_OPTIONS, UNLINK_KEY } from '../lib/sign-in-methods';
import { EmailRow } from './EmailRow';
import { OnlyMethodNote } from './OnlyMethodNote';

// Способы входа — порт pages/me-section/components/SignInMethodsSection.tsx: почта, Telegram, MAX и куда слать вопросы
export const SignInMethodsSection = () => {
  const state = useLinkState();
  const code = useCreateLinkCode();
  const unlink = useUnlink();
  const notify = useSetNotify();

  return (
    <ScreenSection>
      <QueryState query={state}>
        {(data) => (
          <View className="gap-3">
            <List>
              <EmailRow state={data} />
              {MESSENGERS.map((m) => {
                const isLinked = data.linked.includes(m);
                return (
                  <ListRow
                    key={m}
                    title={MESSENGER_LABEL[m]}
                    meta={isLinked ? 'привязан' : 'не привязан'}
                    trail={
                      isLinked ? (
                        data.canUnlink[UNLINK_KEY[m]] ? (
                          <ConfirmAction
                            trigger={<Button variant="outline" size="xs" />}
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
                        <Button
                          variant="outline"
                          size="xs"
                          icon={Link}
                          loading={code.isPending && code.variables === m}
                          disabled={code.isPending}
                          onPress={() => code.mutate(m)}
                        >
                          Привязать
                        </Button>
                      ) : undefined
                    }
                  />
                );
              })}
            </List>
            {data.linked.length > 1 && (
              <View className="gap-2">
                <Text size="sm" tone="soft">
                  Куда присылать вопросы и напоминания
                </Text>
                <Segmented
                  options={NOTIFY_OPTIONS}
                  value={data.notify.length === 2 ? NOTIFY_BOTH : (data.notify[0] ?? '')}
                  onValueChange={(v) => notify.mutate(v === NOTIFY_BOTH ? MESSENGERS : [v as Messenger])}
                  stretch
                />
              </View>
            )}
          </View>
        )}
      </QueryState>

      {/* Привязка мессенджера подтверждается в боте по одноразовой ссылке (business-tz, 22.4) */}
      <Sheet
        open={code.data != null}
        onOpenChange={(open) => !open && code.reset()}
        title={`Привязать ${code.data ? MESSENGER_LABEL[code.data.channel] : ''}`}
        description="Открой ссылку и нажми «Старт» у бота. Если в мессенджере уже есть аккаунт, бот спросит, какой оставить."
      >
        <View className="gap-3 pb-2">
          {code.data && (
            // Ссылка на бота — системой, а не встроенным браузером: так сразу откроется приложение мессенджера
            <Button
              size="lg"
              block
              onPress={() => {
                const url = safeMessengerUrl(code.data?.url);
                if (url) void Linking.openURL(url);
              }}
            >
              {`Открыть ${MESSENGER_LABEL[code.data.channel]}`}
            </Button>
          )}
          <Text size="xs" tone="muted">
            Ссылка одноразовая и действует 15 минут.
          </Text>
          <Button
            variant="outline"
            block
            onPress={() => {
              code.reset();
              void state.refetch();
            }}
          >
            Готово
          </Button>
        </View>
      </Sheet>
    </ScreenSection>
  );
};
