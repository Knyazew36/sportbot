import { View } from 'react-native'
import Animated, { ReduceMotion, ZoomIn } from 'react-native-reanimated'

import { useWelcomeMontage } from '../model/use-welcome-montage'
import { RepScene, RestScene, SetScene, StreakScene } from './MontageScenes'

const SCENES = [SetScene, RestScene, RepScene, StreakScene]

// Короткий монтаж о тренировке: подход, отдых, повтор и серия, на которой всё замирает
export const WelcomeMontage = () => {
  const scene = useWelcomeMontage()
  const Scene = SCENES[scene]

  return (
    <View
      accessible
      accessibilityLabel='Подходы, отдых, повторы и серия тренировок'
      className='size-[300px] self-center'
    >
      <Animated.View
        key={scene}
        entering={ZoomIn.springify().damping(14).reduceMotion(ReduceMotion.System)}
        style={{ flex: 1 }}
      >
        <Scene />
      </Animated.View>
    </View>
  )
}
