import { useVacuumSessions } from '@/shared/local/entities/vacuum';

import { ROUTES } from '@/shared/config/routes';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftStickyFooter } from '@/shared/ui/kit/SoftStickyFooter';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';
import { openVacuumRun } from '@/widgets/vacuum/open-run';

import { ContraNote } from './components/ContraNote';
import { LevelHero } from './components/LevelHero';
import { LevelPicker } from './components/LevelPicker';
import { PosePicker } from './components/PosePicker';
import { Technique } from './components/Technique';
import { useVacuumFlow } from './model/use-vacuum-flow';

// Вакуум живота: поза, предложенный в ней уровень, противопоказания и техника — всё видно до кнопки «Начать»
const VacuumPage = () => {
  const sessions = useVacuumSessions();
  const { pose, level, suggested, pickPose, pickLevel, markStarted } = useVacuumFlow(sessions.data ?? []);

  return (
    <Screen
      refreshable
      fullscreen
      // Сюда приходят из «Программ» и с «Сегодня»: «Назад» возвращает туда, откуда пришли
      header={<SoftTopBar backTo={ROUTES.PROGRAMS} title="Вакуум живота" />}
      footer={
        sessions.data ? (
          <SoftStickyFooter>
            <KeyButton
              tone="blue"
              onPress={() => {
                markStarted();
                openVacuumRun(level.level, pose);
              }}
            >
              Начать
            </KeyButton>
          </SoftStickyFooter>
        ) : null
      }
      className="gap-5 pt-2"
    >
      <SoftQueryState query={sessions}>
        {(history) => (
          <>
            <LevelHero level={level} pose={pose} suggested={suggested} history={history} />
            <PosePicker value={pose} onChange={pickPose} />
            <LevelPicker value={level.level} onChange={pickLevel} />
            <ContraNote />
            <Technique />
          </>
        )}
      </SoftQueryState>
    </Screen>
  );
};

export default VacuumPage;
