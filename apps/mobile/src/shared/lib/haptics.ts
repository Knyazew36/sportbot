import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

// Вибрация вместе с тостами и действиями — как haptic во фронте (WebApp.HapticFeedback)
const impact = (style: Haptics.ImpactFeedbackStyle) => {
  void Haptics.impactAsync(style);
};

export const haptic = {
  tap: () => impact(Haptics.ImpactFeedbackStyle.Light),
  // Шаг крутилки. Свой импульс expo на Android слабый и смазанный — берём системный щелчок
  step: () =>
    Platform.OS === 'android'
      ? void Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Context_Click)
      : impact(Haptics.ImpactFeedbackStyle.Light),
  success: () => void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  error: () => void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
  warning: () => void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning),
};
