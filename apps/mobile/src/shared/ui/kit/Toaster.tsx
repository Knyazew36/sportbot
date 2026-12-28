import { CircleCheck, Info, OctagonX, TriangleAlert } from 'lucide-react-native';
import { Toaster as SonnerToaster } from 'sonner-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { fonts } from '@/shared/theme/fonts';

// Крупнее веба (там 16 и 15/14): на телефоне тост читался мельче остального приложения.
// Размеры как у иконки по умолчанию и названия строки списка
const ICON_SIZE = 20;

// Порт shared/ui/shadcn/toast.tsx фронта: чернильная плитка без рамки и тени, ошибка — красная, успех — мятный.
// Сверху: снизу тост закрыли бы липкая кнопка и меню
export const Toaster = () => {
  const { colors } = useTheme();
  return (
    <SonnerToaster
      position="top-center"
      gap={12}
      icons={{
        success: <CircleCheck size={ICON_SIZE} color="#0a0a0a" />,
        error: <OctagonX size={ICON_SIZE} color={colors.paper} />,
        warning: <TriangleAlert size={ICON_SIZE} color={colors.paper} />,
        info: <Info size={ICON_SIZE} color={colors.paper} />,
      }}
      toastOptions={{
        style: {
          borderRadius: 22,
          borderWidth: 0,
          backgroundColor: colors.ink,
          paddingVertical: 12,
          paddingHorizontal: 16,
          // Тень sonner по умолчанию выключена: в мягкой системе теней нет
          shadowOpacity: 0,
          elevation: 0,
        },
        error: { backgroundColor: colors.danger },
        success: { backgroundColor: colors.live },
        toastContentStyle: { gap: 12, alignItems: 'center' },
        titleStyle: {
          fontFamily: fonts.sansMedium,
          fontWeight: undefined,
          fontSize: 16,
          lineHeight: 22,
          letterSpacing: -0.32,
          color: colors.paper,
        },
        descriptionStyle: {
          fontFamily: fonts.sans,
          fontSize: 15,
          lineHeight: 20,
          letterSpacing: -0.3,
          color: colors.paper,
          opacity: 0.75,
        },
      }}
    />
  );
};
