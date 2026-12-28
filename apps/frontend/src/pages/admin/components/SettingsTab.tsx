import { useAppSettings, useUpdateAppSettings } from '@sportbot/api/entities/app-settings'
import { QueryState } from '@/shared/ui/kit/QueryState'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { SoftSwitch } from '@/shared/ui/kit/SoftSwitch'

import { AppVersionsForm } from './AppVersionsForm'

// Настройки мобильного приложения: приходят в него с сервера, без новой сборки
export const SettingsTab = () => {
  const settings = useAppSettings()
  const update = useUpdateAppSettings()

  return (
    <SoftSection title='Мобильное приложение'>
      <QueryState
        query={settings}
      >
        {data => (
          <>
          <RowGroup>
            <Row
              title='Кнопки Telegram'
              meta='вход, привязка и выгрузка файлом'
              trail={
                <SoftSwitch
                  aria-label='Кнопки Telegram'
                  checked={data.showTelegram ?? false}
                  disabled={update.isPending}
                  onCheckedChange={showTelegram => update.mutate({ showTelegram })}
                />
              }
            />
          </RowGroup>
            <AppVersionsForm values={{ latestVersion: data.latestVersion ?? '', minVersion: data.minVersion ?? '' }} />
          </>
        )}
      </QueryState>
    </SoftSection>
  )
}
