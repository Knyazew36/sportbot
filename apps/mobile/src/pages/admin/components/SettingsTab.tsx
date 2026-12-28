import { useAppSettings, useUpdateAppSettings } from '@sportbot/api/entities/app-settings';

import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { SoftSwitch } from '@/shared/ui/kit/SoftSwitch';

import { AppVersionsForm } from './AppVersionsForm';

// Настройки мобильного приложения: приходят в него с сервера, без новой сборки
export const SettingsTab = () => {
  const settings = useAppSettings();
  const update = useUpdateAppSettings();

  return (
    <SoftSection title="Мобильное приложение">
      <SoftQueryState query={settings} className="">
        {(data) => (
          <>
          <RowGroup>
            <Row
              title="Кнопки Telegram"
              meta="вход, привязка и выгрузка файлом"
              trail={
                <SoftSwitch
                  accessibilityLabel="Кнопки Telegram"
                  checked={data.showTelegram ?? false}
                  disabled={update.isPending}
                  onCheckedChange={(showTelegram) => update.mutate({ showTelegram })}
                />
              }
            />
          </RowGroup>
            <AppVersionsForm values={{ latestVersion: data.latestVersion ?? '', minVersion: data.minVersion ?? '' }} />
          </>
        )}
      </SoftQueryState>
    </SoftSection>
  );
};
