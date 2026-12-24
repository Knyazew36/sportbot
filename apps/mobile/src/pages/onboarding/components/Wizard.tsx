import { useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import Animated, { FadeInDown, FadeInLeft, FadeInRight } from 'react-native-reanimated';
import { ArrowRight, Check, ChevronLeft } from 'lucide-react-native';

import type { OnboardingState } from '@sportbot/api/entities/onboarding';
import { Screen, StickyFooter } from '@/shared/ui/kit/Screen';
import { Icon } from '@/shared/ui/kit/Icon';
import { Lead, Poster } from '@/shared/ui/kit/Typography';
import { Button } from '@/shared/ui/kit/Button';

import { SCREEN, type StepHandle } from '../model/steps';
import { useOnboardingWizard } from '../model/use-onboarding-wizard';
import { Progress } from './Progress';
import { StepDays } from './StepDays';
import { StepGender } from './StepGender';
import { StepRemind } from './StepRemind';
import { StepTimes } from './StepTimes';

// Мастер первого запуска: один вопрос на экран — «назад» с прогрессом, плакат вопроса, ответы, «Дальше».
// Кнопка в липком низе сабмитит форму активного шага через ref
export const Wizard = ({ state }: { state: OnboardingState }) => {
  const wizard = useOnboardingWizard(state);
  const { step, current, last, pending } = wizard;
  const stepRef = useRef<StepHandle>(null);
  // Откуда въезжает следующий шаг
  const [back, setBack] = useState(false);
  const slide = back ? FadeInLeft : FadeInRight;

  return (
    <Screen
      scroll={false}
      fullscreen
      className="pb-4"
      header={
        <View className="px-gutter h-16 flex-row items-center gap-3">
          {/* На первом шаге возвращаться некуда */}
          {step > 0 && (
            <Button
              variant="outline"
              size="icon"
              accessibilityLabel="Назад"
              disabled={pending}
              onPress={() => {
                setBack(true);
                wizard.back();
              }}
            >
              <Icon as={ChevronLeft} className="text-foreground size-5" />
            </Button>
          )}
          <Progress total={wizard.total} current={wizard.position} />
        </View>
      }
      footer={
        <StickyFooter className="border-t-0">
          <Button
            block
            size="xl"
            variant={last ? 'success' : 'default'}
            loading={pending}
            iconRight={last ? Check : ArrowRight}
            onPress={() => {
              setBack(false);
              stepRef.current?.submit();
            }}
          >
            {last ? 'Начать' : 'Дальше'}
          </Button>
        </StickyFooter>
      }
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <Animated.View key={step} entering={slide.duration(300)} style={{ flexGrow: 1 }}>
          <View className="px-gutter flex-1 gap-8">
            <View className="gap-1">
              <Lead>{current.lead}</Lead>
              <Poster size="display" tone="primary" fit>
                {current.title}
              </Poster>
            </View>

            {/* Ответы прижаты к кнопке: всё, что нажимают, под большим пальцем */}
            <Animated.View entering={FadeInDown.delay(100).duration(300)} style={{ marginTop: 'auto' }}>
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
            </Animated.View>
          </View>
        </Animated.View>
      </ScrollView>
    </Screen>
  );
};
