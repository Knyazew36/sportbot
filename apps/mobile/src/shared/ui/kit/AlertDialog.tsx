import type { ComponentProps, ReactNode } from 'react';
import { Platform, View } from 'react-native';
import * as AlertDialogPrimitive from '@rn-primitives/alert-dialog';
import Animated, { FadeIn, FadeOut, ReduceMotion } from 'react-native-reanimated';
import { FullWindowOverlay as RNFullWindowOverlay } from 'react-native-screens';

import { cn } from '@/shared/lib/utils';

import { Text, TextClassContext, Title } from './Typography';

// Диалог подтверждения — AlertDialog из React Native Reusables (Uniwind) в мягкой системе фронта:
// скруглённая бумага без рамки и тени. Рисуется в PortalHost корневого лейаута — поверх шторок тоже

export const AlertDialog = AlertDialogPrimitive.Root;

// На iOS модальный экран (тренировка) перекрыл бы портал — FullWindowOverlay поднимает диалог над всем окном
const FullWindowOverlay = Platform.OS === 'ios' ? RNFullWindowOverlay : ({ children }: { children: ReactNode }) => children;

export const AlertDialogContent = ({
  className,
  children,
  ...props
}: ComponentProps<typeof AlertDialogPrimitive.Content>) => (
  <AlertDialogPrimitive.Portal>
    <FullWindowOverlay>
      <AlertDialogPrimitive.Overlay className="absolute inset-0 z-50 items-center justify-center bg-black/50 p-4">
        <Animated.View
          entering={FadeIn.duration(150).reduceMotion(ReduceMotion.System)}
          exiting={FadeOut.duration(100).reduceMotion(ReduceMotion.System)}
          style={{ width: '100%', maxWidth: 320 }}
        >
          {/* Портал: цвет текста места вызова сюда не переносим. Кайма в тёмной теме отделяет диалог от подложки */}
          <AlertDialogPrimitive.Content {...props}>
            <TextClassContext.Provider value={undefined}>
              <View className={cn('rounded-sheet bg-sb-paper border-sb-rule gap-6 border p-6', className)}>{children}</View>
            </TextClassContext.Provider>
          </AlertDialogPrimitive.Content>
        </Animated.View>
      </AlertDialogPrimitive.Overlay>
    </FullWindowOverlay>
  </AlertDialogPrimitive.Portal>
);

export const AlertDialogHeader = ({ children }: { children: ReactNode }) => (
  <View className="items-center gap-1.5">{children}</View>
);

export const AlertDialogFooter = ({ children }: { children: ReactNode }) => (
  <View className="flex-col-reverse gap-2">{children}</View>
);

export const AlertDialogTitle = ({ children }: { children: ReactNode }) => (
  <AlertDialogPrimitive.Title asChild>
    <Title size="xl" className="text-center text-sb-ink">
      {children}
    </Title>
  </AlertDialogPrimitive.Title>
);

export const AlertDialogDescription = ({ children }: { children: ReactNode }) => (
  <AlertDialogPrimitive.Description asChild>
    <Text size="sm" className="text-center text-sb-ink/60">
      {children}
    </Text>
  </AlertDialogPrimitive.Description>
);
