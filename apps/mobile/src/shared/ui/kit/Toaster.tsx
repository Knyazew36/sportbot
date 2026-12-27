import { CircleCheck, Info, OctagonX, TriangleAlert } from 'lucide-react-native';
import { Toaster as SonnerToaster } from 'sonner-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { fonts } from '@/shared/theme/fonts';

const ICON_SIZE = 16;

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
          fontSize: 15,
          lineHeight: 21,
          letterSpacing: -0.3,
          color: colors.paper,
        },
        descriptionStyle: {
          fontFamily: fonts.sans,
          fontSize: 14,
          lineHeight: 19,
          letterSpacing: -0.28,
          color: colors.paper,
          opacity: 0.75,
        },
      }}
    />
  );
};
