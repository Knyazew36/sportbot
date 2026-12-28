import { useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import Animated, { FadeInLeft, FadeInRight } from 'react-native-reanimated';
import { ArrowRight, Check, ChevronLeft } from 'lucide-react-native';

import type { OnboardingState } from '@sportbot/api/entities/onboarding';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Screen } from '@/shared/ui/kit/Screen';
import { ScreenTitle } from '@/shared/ui/kit/ScreenTitle';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftStickyFooter } from '@/shared/ui/kit/SoftStickyFooter';

import { SCREEN, type StepHandle } from '../model/steps';
import { useOnboardingWizard } from '../model/use-onboarding-wizard';
import { Progress } from './Progress';
import { StepDays } from './StepDays';
import { StepGender } from './StepGender';
import { StepRemind } from './StepRemind';
import { StepTimes } from './StepTimes';

// Мастер первого запуска: один вопрос на экран — «назад» с прогрессом, вопрос, ответы, «Дальше».
// Кнопка в липком низе сабмитит форму активного шага через ref
export const Wizard = ({ state }: { state: OnboardingState }) => {
  const wizard = useOnboardingWizard(state);
  const { step, current, last, pending } = wizard;
  const stepRef = useRef<StepHandle>(null);
  // Откуда въезжает следующий шаг. Первый показываем без анимации: он появляется прямо во время перехода
  // с приветствия, и прерванное появление оставляло бы ответы прозрачными
  const [direction, setDirection] = useState<'next' | 'back' | null>(null);
  const slide = direction === 'back' ? FadeInLeft : FadeInRight;
  // Тире и строчная буква в model — от прежней плакатной подачи
  const question = current.lead.replace(' —', '');
  const lead = question.charAt(0).toUpperCase() + question.slice(1);

  return (
    <Screen
      scroll={false}
      fullscreen
      className="pb-4"
      header={
        <View className="px-gutter h-16 flex-row items-center gap-3">
          {/* На первом шаге возвращаться некуда */}
          {step > 0 && (
            <SoftButton
              variant="tonal"
              size="icon"
              icon={ChevronLeft}
              accessibilityLabel="Назад"
              disabled={pending}
              onPress={() => {
                setDirection('back');
                wizard.back();
              }}
            />
          )}
          <Progress total={wizard.total} current={wizard.position} />
        </View>
      }
      footer={
        <SoftStickyFooter>
          <KeyButton
            size="xl"
            loading={pending}
            icon={last ? Check : ArrowRight}
            onPress={() => {
              setDirection('next');
              stepRef.current?.submit();
            }}
          >
            {last ? 'Начать' : 'Дальше'}
          </KeyButton>
        </SoftStickyFooter>
      }
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <Animated.View key={step} entering={direction ? slide.duration(300) : undefined} style={{ flexGrow: 1 }}>
          <View className="flex-1 gap-8">
            <ScreenTitle lead={lead} title={current.title} />

            {/* Ответы прижаты к кнопке: всё, что нажимают, под большим пальцем */}
            <View className="px-gutter mt-auto">
              {step === SCREEN.gender && (
                <StepGender
                  ref={stepRef}
                  defaultValues={{ gender: state.gender ?? undefined }}
                  onSubmit={wizard.submitGender}
                  onPick={wizard.previewGender}
                />
              )}
              {step === SCREEN.days && (
                <StepDays ref={stepRef} defaultValues={{ trainingDays: state.trainingDays }} onSubmit={wizard.submitDays} />
              )}
              {step === SCREEN.remind && (
                <StepRemind
                  ref={stepRef}
                  defaultValues={{ remind: wizard.remind ?? 'no' }}
                  morningTime={wizard.times.morningTime}
                  eveningTime={wizard.times.eveningTime}
                  onSubmit={wizard.submitRemind}
                  onPick={wizard.pickRemind}
                />
              )}
              {step === SCREEN.times && (
                <StepTimes
                  ref={stepRef}
                  defaultValues={wizard.times}
                  onSubmit={wizard.submitTimes}
                />
              )}
            </View>
          </View>
        </Animated.View>
      </ScrollView>
    </Screen>
  );
};
