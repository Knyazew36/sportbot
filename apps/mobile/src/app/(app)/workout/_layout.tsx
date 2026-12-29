import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { Stack } from 'expo-router';

// Тренировка — полноэкранный стек поверх табов (MOBILE_TZ.md, карта маршрутов)
export default function LayoutWorkout() {
  return (
    // Свой хост шторок: на iOS тренировка — нативная модалка, и шторки из хоста под ней открывались невидимыми
    <BottomSheetModalProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </BottomSheetModalProvider>
  );
}
