import { useState } from 'react'

import { clockOf } from '@sportbot/api/entities/fasting'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'
import { Text, Title } from '@/shared/ui/kit/Typography'

import { LockSection } from './components/LockSection'
import { PhoneScreen } from './components/PhoneScreen'
import { SizeSection } from './components/SizeSection'
import { type MockKey, MOCK_TABS, MOCKS } from './model/mock-states'
import { HOME_SIZES } from './model/sizes'
import { useLightRoot } from './model/use-light-root'
import { widgetView } from './model/widget-view'

// Превью виджетов голодания для рабочего стола телефона: мок-данные, без входа из бота
const FastingWidgetPage = () => {
  useLightRoot()
  const [key, setKey] = useState<MockKey>('fasting')
  const mock = MOCKS[key]
  const view = widgetView(mock)

  return (
    <main className='sb bg-sb-paper text-sb-ink flex min-h-dvh flex-col gap-10 px-3 py-6'>
      <header className='mx-auto flex w-full max-w-[756px] flex-col items-center gap-3 text-center'>
        <Title
          as='h1'
          size='2xl'
        >
          Виджет голодания
        </Title>
        <Text
          size='sm'
          className='text-sb-ink/55'
        >
          Первая версия — Android: 2×2, 4×2 и 4×1. iOS пропущен. Без секунд и обратного отсчёта: крупно — время на
          часах, оно не устаревает между обновлениями. Кнопки открывают приложение, серии на виджете нет
        </Text>
        <SoftTabs
          ariaLabel='Состояние'
          options={MOCK_TABS}
          value={key}
          onValueChange={setKey}
        />
      </header>

      {HOME_SIZES.map(({ Widget, title, shows, tap }) => (
        <SizeSection
          key={title}
          title={title}
          shows={shows}
          tap={tap}
        >
          {[false, true].map(dark => (
            <PhoneScreen
              key={String(dark)}
              dark={dark}
              time={clockOf(mock.now)}
            >
              <Widget view={view} />
            </PhoneScreen>
          ))}
        </SizeSection>
      ))}

      <LockSection
        view={view}
        time={clockOf(mock.now)}
      />
    </main>
  )
}

export default FastingWidgetPage
