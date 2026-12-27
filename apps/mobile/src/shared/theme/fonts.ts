// Статические начертания шрифтов (variable-шрифты в RN работают плохо).
// Загружаются в корневом _layout через expo-font, до скрытия сплэша.
import { GolosText_400Regular, GolosText_500Medium, GolosText_700Bold } from '@expo-google-fonts/golos-text';
import { Oswald_500Medium, Oswald_700Bold } from '@expo-google-fonts/oswald';

// Источники для useFonts: ключи — имена, которыми шрифты доступны в fontFamily
export const fontSources = {
  GolosText_400Regular,
  GolosText_500Medium,
  GolosText_700Bold,
  Oswald_700Bold,
  Oswald_500Medium,
};

export const fonts = {
  // Основной гротеск
  sans: 'GolosText_400Regular',
  sansMedium: 'GolosText_500Medium',
  sansBold: 'GolosText_700Bold',
  // Плакатный кондензированный: заголовки и цифры
  display: 'Oswald_700Bold',
  displayMedium: 'Oswald_500Medium',
} as const;

export type FontName = keyof typeof fonts;
