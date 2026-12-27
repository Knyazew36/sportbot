import { Easing, ReduceMotion } from 'react-native-reanimated';

// Одна длительность и кривая на всё, что едет: пилюли меню и вкладок, тумблер, полосы — как MOTION во фронте.
// Пружин нет: они дают дрожание в конце хода
export const SLIDE = { duration: 360, easing: Easing.bezier(0.32, 0.72, 0, 1), reduceMotion: ReduceMotion.System };
