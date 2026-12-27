import { ArrowLeftIcon, ArrowRightIcon, CheckIcon } from 'lucide-react'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'

import { useState } from 'react'

import type { OnboardingState } from '@sportbot/api/entities/onboarding'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { Screen, StickyFooter } from '@/shared/ui/kit/Screen'
import { ScreenTitle } from '@/shared/ui/kit/ScreenTitle'
import { SegmentBar } from '@/shared/ui/kit/SegmentBar'
import { SoftButton } from '@/shared/ui/kit/SoftButton'

import { ITEM_VARIANTS, STEP_VARIANTS } from '../model/motion'
import { FORM_ID, SCREEN } from '../model/steps'
import { useOnboardingWizard } from '../model/use-onboarding-wizard'
import { StepDays } from './StepDays'
import { StepGender } from './StepGender'
import { StepRemind } from './StepRemind'
import { StepTimes } from './StepTimes'

// Мастер первого запуска: один вопрос на экран — «назад» с прогрессом, вопрос, ответы, «Дальше»
export const Wizard = ({ state }: { state: OnboardingState }) => {
  const wizard = useOnboardingWizard(state)
  const { step, current, last, total, pending } = wizard
  // Откуда въезжает следующий шаг: 1 — вперёд, -1 — назад
  const [dir, setDir] = useState(1)

  return (
    <MotionConfig reducedMotion='user'>
      <Screen
        header={
          <div className='px-gutter flex min-h-14 items-center gap-3 pt-3'>
            {/* На первом шаге возвращаться некуда */}
            {step > 0 && (
              <SoftButton
                variant='tonal'
                size='icon'
                aria-label='Назад'
                disabled={pending}
                onClick={() => {
                  setDir(-1)
                  wizard.back()
                }}
              >
                <ArrowLeftIcon aria-hidden />
              </SoftButton>
            )}
            <div
              className='text-sb-blue flex-1 px-2'
              role='progressbar'
              aria-valuemin={1}
              aria-valuemax={total}
              aria-valuenow={step + 1}
              aria-label={`Шаг ${step + 1} из ${total}`}
            >
              <SegmentBar
                total={total}
                done={step + 1}
              />
            </div>
          </div>
        }
        footer={
          <StickyFooter className='block pb-[max(1rem,var(--sb-bottom-inset))]'>
            <KeyButton
              type='submit'
              form={FORM_ID}
              icon={last ? CheckIcon : ArrowRightIcon}
              disabled={pending}
              onClick={() => setDir(1)}
            >
              {last ? 'Начать' : 'Дальше'}
            </KeyButton>
          </StickyFooter>
        }
        className='overflow-x-clip pb-4'
      >
        <AnimatePresence
          mode='wait'
          custom={dir}
        >
          <motion.div
            key={step}
            custom={dir}
            variants={STEP_VARIANTS}
            initial='enter'
            animate='center'
            exit='exit'
            className='flex flex-1 flex-col gap-8'
          >
            <motion.div variants={ITEM_VARIANTS}>
              <ScreenTitle
                title={current.title}
                description={current.description}
              />
            </motion.div>

            {/* Ответы прижаты к кнопке: всё, что нажимают, под большим пальцем */}
            <motion.div
              variants={ITEM_VARIANTS}
              className='px-gutter mt-auto'
            >
              {step === SCREEN.gender && (
                <StepGender
                  formId={FORM_ID}
                  defaultValues={{ gender: state.gender ?? undefined }}
                  onSubmit={wizard.submitGender}
                  onPick={wizard.previewGender}
                />
              )}
              {step === SCREEN.days && (
                <StepDays
                  formId={FORM_ID}
                  defaultValues={{ trainingDays: state.trainingDays }}
                  onSubmit={wizard.submitDays}
                />
              )}
              {step === SCREEN.remind && (
                <StepRemind
                  formId={FORM_ID}
                  defaultValues={{ remind: wizard.remind ?? 'no' }}
                  morningTime={wizard.times.morningTime}
                  eveningTime={wizard.times.eveningTime}
                  onSubmit={wizard.submitRemind}
                  onPick={wizard.pickRemind}
                />
              )}
              {step === SCREEN.times && (
                <StepTimes
                  formId={FORM_ID}
                  defaultValues={wizard.times}
                  onSubmit={wizard.submitTimes}
                />
              )}
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </Screen>
    </MotionConfig>
  )
}
