import { pluralize } from '@front-cmdt/utils/pluralize';
import { useKeepAwake } from 'expo-keep-awake';
import { Hand, SkipForward } from 'lucide-react-native';

import type { VacuumLevel } from '@sportbot/api/entities/vacuum';

import { cn } from '@/shared/lib/utils';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftStickyFooter } from '@/shared/ui/kit/SoftStickyFooter';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';
import { Poster, Text } from '@/shared/ui/kit/Typography';
import { POSE_LABEL } from '@/widgets/vacuum/labels';

import { HOLD_HINT, PREPARE_HINT, REST_SECOND_FORMS, SECOND_FORMS } from '../lib/run-texts';
import type { VacuumRunFlow } from '../model/use-vacuum-run-flow';
import { RunRing } from './RunRing';
import { SetBars } from './SetBars';

type RunStageProps = { flow: VacuumRunFlow; level: VacuumLevel; onClose: () => void };

// Подготовка, удержание и отдых: одна раскладка, меняются цвет, цифра и клавиша
export const RunStage = ({ flow, level, onClose }: RunStageProps) => {
  // Пока идёт занятие, экран не гаснет. Activity может исчезнуть раньше экрана — ошибку снятия глушим
  useKeepAwake(undefined, { suppressDeactivateWarnings: true });
  const { colors } = useTheme();
  const { phase, holds, elapsed, duration } = flow;
  const set = holds.length + 1;
  const pose = POSE_LABEL[flow.session.pose];
  const left = Math.ceil(duration - elapsed);

  const view =
    phase === 'hold'
      ? {
          title: 'Держи',
          tone: 'text-sb-blue',
          color: colors.blue,
          // Удержание считает вверх, подготовка и отдых — вниз
          value: Math.floor(elapsed),
          caption: `из ${level.seconds} секунд`,
          fill: elapsed / duration,
          to: 1,
          hint: HOLD_HINT,
        }
      : phase === 'rest'
        ? {
            title: 'Отдых',
            tone: 'text-rest-ink',
            color: colors.restInk,
            value: left,
            caption: pluralize(left, REST_SECOND_FORMS),
            fill: 1 - elapsed / duration,
            to: 0,
            hint: `Расслабь живот и дыши как обычно. Дальше: ${level.seconds} секунд, ${pose}.`,
          }
        : {
            title: 'Вдох — полный выдох',
            tone: 'text-sb-ink',
            color: colors.ink,
            value: left,
            caption: pluralize(left, SECOND_FORMS),
            fill: 1 - elapsed / duration,
            to: 0,
            hint: PREPARE_HINT[flow.session.pose],
          };

  return (
    <Screen
      fullscreen
      scroll={false}
      header={
        <>
          <SoftTopBar
            onBack={onClose}
            title={`Уровень ${level.level}`}
            subtitle={
              phase === 'rest' ? `Дальше подход ${set} из ${level.holds}` : `Подход ${set} из ${level.holds} · ${pose}`
            }
            action={
              <SoftButton variant="tonal" size="sm" onPress={flow.finish}>
                Закончить
              </SoftButton>
            }
          />
          <SetBars total={level.holds} done={holds.length} />
        </>
      }
      footer={
        // Высота постоянная: на подготовке клавиши нет, а кольцо не должно прыгать
        <SoftStickyFooter className="min-h-[88px]">
          {phase === 'hold' && (
            <KeyButton tone="contrast" icon={Hand} onPress={flow.release}>
              Отпустил
            </KeyButton>
          )}
          {phase === 'rest' && (
            <KeyButton tone="rest" icon={SkipForward} onPress={flow.skipRest}>
              Пропустить отдых
            </KeyButton>
          )}
        </SoftStickyFooter>
      }
      className="items-center justify-center gap-7 px-6 py-0"
    >
      <Poster size="lg" accessibilityLiveRegion="polite" className={cn('text-center', view.tone)}>
        {view.title}
      </Poster>
      <RunRing
        value={view.value}
        caption={view.caption}
        fill={view.fill}
        to={view.to}
        ms={(duration - elapsed) * 1000}
        color={view.color}
      />
      <Text size="lg" className="text-sb-ink/70 text-center">
        {view.hint}
      </Text>
    </Screen>
  );
};
