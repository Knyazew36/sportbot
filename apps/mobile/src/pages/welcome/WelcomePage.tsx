import { router } from 'expo-router'
import { View } from 'react-native'

import { ROUTES } from '@/shared/config/routes'
import { LayoutAuth } from '@/shared/layouts/layout-auth/LayoutAuth'
import { BrandMark } from '@/shared/ui/kit/BrandMark'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Title } from '@/shared/ui/kit/Typography'

import { WelcomeMontage } from './components/WelcomeMontage'
import { startAsGuest } from './model/start-as-guest'

// Первый экран без аккаунта и гостевого режима: начать сразу или войти
const WelcomePage = () => (
  <LayoutAuth
    title='Тренировка уже расписана'
    description='Вчерашний рекорд сегодня станет разминкой...'
    top={
      <>
        <View className='flex-row items-center gap-2.5'>
          <BrandMark size='sm' />
          <Title
            size='lg'
            className='text-sb-ink'
          >
            Спортбот
          </Title>
        </View>
        {/* Свободное место делится поровну с зазором лейаута — сцена встаёт по центру */}
        <View className='min-h-4 grow' />
        <WelcomeMontage />
      </>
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

export default WelcomePage
