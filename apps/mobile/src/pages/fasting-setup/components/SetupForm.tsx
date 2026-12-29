import type { FastingSettings } from '@sportbot/api/entities/fasting'
import { Controller, useWatch } from 'react-hook-form'
import { View } from 'react-native'

import { ErrorText } from '@/shared/ui/kit/ErrorText'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { SoftSwitch } from '@/shared/ui/kit/SoftSwitch'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'
import { Stepper } from '@/shared/ui/kit/Stepper'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text } from '@/shared/ui/kit/Typography'

import { REMIND_BEFORE, STREAK_MODES } from '../model/options'
import type { FastingSetupFlow } from '../model/use-fasting-setup-flow'

import { ContraNote } from './ContraNote'
import { WindowField } from './WindowField'

type SetupFormProps = {
  settings: FastingSettings
  flow: FastingSetupFlow
}

// Настройка режима: окно на круге, напоминания и правило серии. Кнопка сохранения — в липком низу экрана
export const SetupForm = ({ settings, flow }: SetupFormProps) => {
  const { control, errors } = flow
  const streakMode = useWatch({ control, name: 'streakMode' })

  return (
    <View className='gap-8'>
      {!settings.disclaimerAcceptedAt ? <ContraNote /> : null}

      <SoftSection title='Режим'>
        <Controller
          control={control}
          name='window'
          render={({ field }) => (
            <WindowField
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
        <ErrorText errors={errors.window?.minutes} />
      </SoftSection>

      <SoftSection title='Напоминания'>
        <RowGroup>
          <Row
            title='Перед концом окна еды'
            meta='Чтобы успеть поесть'
          >
            <Controller
              control={control}
              name='remindBefore'
              render={({ field }) => (
                <SoftTabs
                  ariaLabel='За сколько напомнить о конце окна еды'
                  size='sm'
                  stretch
                  options={REMIND_BEFORE}
                  value={String(field.value) as (typeof REMIND_BEFORE)[number]['value']}
                  onValueChange={value => field.onChange(Number(value))}
                />
              )}
            />
          </Row>
          <Controller
            control={control}
            name='remindStart'
            render={({ field }) => (
              <Row
                title='Начало без еды'
                meta='Когда пора перестать есть'
                onPress={() => field.onChange(!field.value)}
                trail={
                  <SoftSwitch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    accessibilityLabel='Напомнить о начале периода без еды'
                    className={field.value ? 'bg-sb-fast' : undefined}
                  />
                }
              />
            )}
          />
          <Controller
            control={control}
            name='remindGoal'
            render={({ field }) => (
              <Row
                title='Можно есть'
                meta='Когда отрезок без еды закончился'
                // Строка переключает тумблер целиком — замена htmlFor фронта
                onPress={() => field.onChange(!field.value)}
                trail={
                  <SoftSwitch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    accessibilityLabel='Напомнить, когда можно есть'
                    className={field.value ? 'bg-sb-fast' : undefined}
                  />
                }
              />
            )}
          />
        </RowGroup>
      </SoftSection>

      <SoftSection title='Период'>
        <Controller
          control={control}
          name='streakMode'
          render={({ field }) => (
            <SoftTabs
              ariaLabel='Как считать серию'
              stretch
              options={STREAK_MODES}
              value={field.value}
              onValueChange={field.onChange}
            />
          )}
        />
        {streakMode === 'WEEKLY' ? (
          <Tile className='gap-3'>
            <Controller
              control={control}
              name='weeklyGoal'
              render={({ field }) => (
                <Stepper
                  accessibilityLabel='Дней в неделю'
                  value={field.value}
                  onChange={field.onChange}
                  min={1}
                  max={6}
                  unit='из 7'
                />
              )}
            />
            <Text
              size='xs'
              className='text-sb-ink/55 text-center'
            >
              Серия растёт каждую неделю, где набрано столько дней. Пропущенный день её не рвёт
            </Text>
          </Tile>
        ) : (
          <Text
            size='xs'
            className='text-sb-ink/55 px-2'
          ></Text>
        )}
      </SoftSection>
    </View>
  )
}
