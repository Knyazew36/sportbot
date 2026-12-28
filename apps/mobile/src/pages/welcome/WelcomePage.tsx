import { router } from 'expo-router'
import { View } from 'react-native'

import { ROUTES } from '@/shared/config/routes'
import { LayoutAuth } from '@/shared/layouts/layout-auth/LayoutAuth'
import { BrandMark } from '@/shared/ui/kit/BrandMark'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Title } from '@/shared/ui/kit/Typography'

import { WelcomeBackdrop } from './components/WelcomeBackdrop'
import { startAsGuest } from './model/start-as-guest'
import { useGuestDbAhead } from './model/use-guest-db-ahead'

// Первый экран без аккаунта и гостевого режима: начать сразу или войти
const WelcomePage = () => {
  useGuestDbAhead()

  return (
    <LayoutAuth
      title='Тренировка уже расписана'
      description='Вчерашний рекорд сегодня станет разминкой...'
      backdrop={<WelcomeBackdrop />}
      top={
        <View className='flex-row items-center gap-2.5'>
          <BrandMark size='sm' />
          <Title
            size='lg'
            className='text-sb-ink'
          >
            Спортбот
          </Title>
        </View>
      }
      footer={
        <SoftButton
          variant='ghost'
          onPress={() => router.push(ROUTES.LOGIN)}
        >
          Войти в аккаунт
        </SoftButton>
      }
    >
      <KeyButton
        size='xl'
        onPress={startAsGuest}
      >
        Погнали
      </KeyButton>
    </LayoutAuth>
  )
}

export default WelcomePage
