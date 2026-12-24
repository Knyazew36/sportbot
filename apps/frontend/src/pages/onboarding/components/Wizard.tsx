import { ArrowRightIcon, CheckIcon, ChevronLeftIcon } from 'lucide-react'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'

import { useState } from 'react'

import type { OnboardingState } from '@sportbot/api/entities/onboarding'
import { Screen, StickyFooter } from '@/shared/ui/kit/Screen'
import { Lead, Poster } from '@/shared/ui/kit/Typography'
import { Button } from '@/shared/ui/shadcn/animate-ui/components/buttons/button'

import { ITEM_VARIANTS, STEP_VARIANTS } from '../model/motion'
import { FORM_ID, SCREEN } from '../model/steps'
import { useOnboardingWizard } from '../model/use-onboarding-wizard'
import { Progress } from './Progress'
import { StepDays } from './StepDays'
import { StepGender } from './StepGender'
import { StepRemind } from './StepRemind'
import { StepTimes } from './StepTimes'

// Мастер первого запуска: один вопрос на экран — «назад» с прогрессом, плакат вопроса, ответы, «Дальше»
export const Wizard = ({ state }: { state: OnboardingState }) => {
  const wizard = useOnboardingWizard(state)
  const { step, current, last, total, pending } = wizard
  // Откуда въезжает следующий шаг: 1 — вперёд, -1 — назад
  const [dir, setDir] = useState(1)

  return (
    <MotionConfig reducedMotion='user'>
      <Screen
        header={
          <div className='px-gutter flex h-16 items-center gap-3 pt-3'>
            {/* На первом шаге возвращаться некуда */}
            {step > 0 && (
              <Button
                variant='outline'
                size='icon'
                aria-label='Назад'
                disabled={pending}
                onClick={() => {
                  setDir(-1)
                  wizard.back()
                }}
              >
                <ChevronLeftIcon className='size-5' />
              </Button>
            )}
            <Progress
              total={total}
              current={step}
            />
          </div>
        }
        footer={
          <StickyFooter className='block border-t-0 pb-[max(1rem,var(--sb-bottom-inset))]'>
            <Button
              type='submit'
              form={FORM_ID}
              variant={last ? 'success' : 'default'}
              size='xl'
              disabled={pending}
              className='w-full'
              onClick={() => setDir(1)}
            >
              {last ? 'Начать' : 'Дальше'}
              {last ? (
                <CheckIcon
                  className='size-7'
                  strokeWidth={3}
                />
              ) : (
                <ArrowRightIcon
                  className='size-7'
                  strokeWidth={2.5}
                />
              )}
            </Button>
          </StickyFooter>
        }
        className='px-gutter overflow-x-clip pb-4'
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
              <Lead>{current.lead}</Lead>
              <Poster
                as='h1'
                size='display'
                tone='primary'
                fit
                className='mt-1'
              >
                {current.title}
              </Poster>
            </motion.div>

            {/* Ответы прижаты к кнопке: всё, что нажимают, под большим пальцем */}
            <motion.div
              variants={ITEM_VARIANTS}
              className='mt-auto'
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
