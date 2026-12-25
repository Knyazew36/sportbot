import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { PrismaService } from 'prisma/prisma.service';

import {
  addDays,
  BotChannelKey,
  BotSender,
  localToday,
  SportAccountService,
  WEEKDAY_ORDER,
  WEEKDAY_SHORT,
  weekStart,
} from '@/bot';
import { WEIGHT_MODE_TITLE } from '@/catalog/weight-mode';
import { durationText, isTimed } from '@/catalog/measure';
import {
  Equipment,
  ExerciseMeasure,
  Prisma,
  SportProfile,
  User,
} from '@/generated/prisma/client';
import { PLAN_SCHEMA, planLine, toPlanDoc } from '@/program/program-plan';
import { PROGRAM_INCLUDE } from '@/program/program.service';
import { exerciseRests } from '@/workout/workout-timing';

import { StatsExportResponseDto } from './dto/stats-export.response.dto';
import {
  ExerciseProgress,
  ProgressStatus,
  ProgressUnit,
  StatsService,
} from './stats.service';

export type ExportPeriod = '1m' | '3m';

const PERIOD_DAYS: Record<ExportPeriod, number> = { '1m': 31, '3m': 92 };
const PERIOD_TEXT: Record<ExportPeriod, string> = {
  '1m': 'месяц',
  '3m': '3 месяца',
};
const DONE_STATUSES = ['FINISHED', 'AUTO_CLOSED'] as const;

const EQUIPMENT_TEXT: Record<Equipment, string> = {
  BARBELL: 'штанга',
  DUMBBELL: 'гантели',
  MACHINE: 'тренажёр',
  BODYWEIGHT: 'свой вес',
};
const STATUS_TEXT: Record<ProgressStatus, string> = {
  growing: 'растёт',
  flat: 'без изменений',
  stalled: 'стоит 3+ недели',
  idle: 'в периоде не делали',
};
const UNIT_TEXT: Record<ProgressUnit, string> = {
  kg: 'кг',
  reps: 'повт.',
  sec: 'с',
  min: 'мин',
};

const WORKOUT_INCLUDE = {
  exercises: {
    orderBy: { position: 'asc' },
    include: {
      exercise: { select: { name: true, measure: true } },
      replacedExercise: { select: { name: true } },
      sets: { orderBy: { number: 'asc' } },
    },
  },
} satisfies Prisma.WorkoutInclude;

type WorkoutRow = Prisma.WorkoutGetPayload<{ include: typeof WORKOUT_INCLUDE }>;
type ItemRow = WorkoutRow['exercises'][number];

const isoDate = (date: Date): string => date.toISOString().slice(0, 10);
const num = (value: number): string => String(Number(value.toFixed(2)));

/** Подход для файла: «80×8», «св×12» — без веса, «45 с» — на время. */
const setText = (
  measure: ExerciseMeasure,
  set: { weight: Prisma.Decimal; reps: number },
): string => {
  if (isTimed(measure)) return durationText(set.reps);
  const weight = Number(set.weight);
  return `${weight ? num(weight) : 'св'}×${set.reps}`;
};

const bestText = (e: ExerciseProgress): string =>
  e.unit === 'kg'
    ? `${num(e.best.weight)}×${e.best.reps}`
    : `${num(e.best.value)} ${UNIT_TEXT[e.unit]}`;

/**
 * Выгрузка тренировок одним Markdown-файлом для разбора нейросетью: история, агрегаты, справочник
 * и редактируемый JSON-блок плана, который потом принимает импорт (ProgramImportService).
 */
@Injectable()
export class StatsExportService {
  private readonly logger = new Logger(`📊 ${StatsExportService.name}`);

  constructor(
    private readonly prisma: PrismaService,
    private readonly accounts: SportAccountService,
    private readonly stats: StatsService,
    private readonly sender: BotSender,
  ) {}

  // ── Выгрузка ────────────────────────────────────────────────────────────

  public async build(
    userId: number,
    period: ExportPeriod,
  ): Promise<StatsExportResponseDto> {
    const profile = await this.accounts.profile(userId);
    const today = localToday(profile.timeZone);
    const days = PERIOD_DAYS[period];
    const from = addDays(today, -(days - 1));
    const sections = await Promise.all([
      this.profileSection(profile, from, today),
      this.aggregatesSection(userId, from, today, days),
      this.historySection(userId, from, today),
      this.catalogSection(userId),
      this.planSection(profile),
    ]);
    const text = [
      `# Тренировки за ${PERIOD_TEXT[period]}: ${isoDate(from)} — ${isoDate(today)}`,
      '',
      'Выгрузка из Спортбота. Веса — в кг. Подход записан как `вес×повторы`; `св×12` — без веса;',
      'у упражнений на время — длительность. Даты — в часовом поясе владельца.',
      '',
      ...sections.flat(),
    ].join('\n');
    this.logger.log(
      `Выгрузка собрана: userId=${userId}, период=${period}, символов=${text.length}`,
    );
    return { fileName: `sportbot-${isoDate(today)}-${period}.md`, text };
  }

  /** Из приложения: бот присылает файл в чат. Документы умеет только Telegram. */
  public async send(
    user: User,
    period: ExportPeriod,
    channel: BotChannelKey | null,
  ): Promise<void> {
    const via = channel ?? 'TELEGRAM';
    const { fileName, text } = await this.build(user.id, period);
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sportbot-export-'));
    const file = path.join(dir, fileName);
    fs.writeFileSync(file, text, 'utf8');
    try {
      await this.sender.sendVia(via, user, {
        text: `Тренировки за ${PERIOD_TEXT[period]}. Отдай файл нейросети, а исправленный план вставь в приложении: Профиль → Импорт плана.`,
        file: { path: file, name: fileName },
      });
      this.logger.log(
        `Выгрузка отправлена в чат: userId=${user.id}, ${via}, период=${period}`,
      );
    } catch (error) {
      this.logger.warn(
        `Выгрузка не доставлена: userId=${user.id}, ${via}: ${(error as Error).message}`,
      );
      throw new BadRequestException(
        via === 'TELEGRAM'
          ? 'Не получилось написать в чат — открой бота и нажми «Старт», потом попробуй ещё раз.'
          : 'Файлом бот присылает только в Telegram — скопируй текст или скачай файл.',
      );
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }

  // ── Разделы файла ───────────────────────────────────────────────────────

  private async profileSection(
    profile: SportProfile,
    from: Date,
    today: Date,
  ): Promise<string[]> {
    const userId = profile.userId;
    const [weights, limitations, pauses] = await Promise.all([
      this.prisma.bodyWeight.findMany({
        where: { userId, date: { gte: from } },
        orderBy: { date: 'asc' },
        select: { date: true, value: true },
      }),
      this.prisma.limitation.findMany({
        where: {
          userId,
          cancelledAt: null,
          startDate: { lte: today },
          OR: [{ endDate: null }, { endDate: { gte: today } }],
        },
        select: { endDate: true, joint: { select: { name: true } } },
      }),
      this.prisma.pause.findMany({
        where: {
          userId,
          startDate: { lte: today },
          OR: [{ endDate: null }, { endDate: { gte: from } }],
        },
        orderBy: { startDate: 'asc' },
        select: { startDate: true, endDate: true, endedAt: true },
      }),
    ]);
    const weekdays = WEEKDAY_ORDER.filter((day) =>
      profile.trainingDays.includes(day),
    ).map((day) => WEEKDAY_SHORT[day]);
    return [
      '## Профиль',
      '',
      `- Пол: ${profile.gender === 'MALE' ? 'мужской' : profile.gender === 'FEMALE' ? 'женский' : 'не указан'}`,
      `- Тренировочные дни: ${weekdays.join(', ') || 'не заданы'}`,
      `- Отдых между подходами по настройке: ${profile.restSeconds} с`,
      `- Серия: сейчас ${profile.currentStreak}, лучшая ${profile.bestStreak}`,
      `- Вес тела, кг: ${weights.map((w) => `${isoDate(w.date)} — ${num(Number(w.value))}`).join('; ') || 'не записывался'}`,
      `- Ограничения по суставам сейчас: ${
        limitations
          .map(
            (l) =>
              `${l.joint.name.toLowerCase()}${l.endDate ? ` (до ${isoDate(l.endDate)})` : ''}`,
          )
          .join(', ') || 'нет'
      }`,
      `- Паузы в периоде: ${
        pauses
          .map(
            (p) =>
              `${isoDate(p.startDate)} — ${p.endedAt ? isoDate(p.endedAt) : p.endDate ? isoDate(p.endDate) : 'сейчас'}`,
          )
          .join('; ') || 'нет'
      }`,
      '',
    ];
  }

  private async aggregatesSection(
    userId: number,
    from: Date,
    today: Date,
    days: number,
  ): Promise<string[]> {
    const weeks = Math.ceil(days / 7);
    const [attendance, planDays, progress, tonnage, load, muscles] =
      await Promise.all([
        this.stats.attendance(userId, from, today, today),
        this.prisma.planDay.findMany({
          where: { userId, status: 'MISSED', date: { gte: from, lte: today } },
          orderBy: { date: 'asc' },
          select: { date: true },
        }),
        this.stats.progressList(userId, { from, today }),
        this.stats.tonnageWeekly(userId, weekStart(today), weeks),
        this.stats.muscleLoad(userId, from, today),
        this.prisma.muscle.findMany({ orderBy: { bodyOrder: 'asc' } }),
      ]);
    const perWeek = (sets: number): number =>
      Math.round((sets / (days / 7)) * 10) / 10;
    const loaded = muscles
      .filter((m) => load.get(m.id))
      .sort((a, b) => load.get(b.id)! - load.get(a.id)!);
    const idle = muscles.filter((m) => !load.get(m.id));
    return [
      '## Итоги периода',
      '',
      `- Посещаемость: ${attendance.done} из ${attendance.planned} запланированных (${attendance.percent}%)`,
      `- Пропущенные дни: ${planDays.map((d) => isoDate(d.date)).join(', ') || 'нет'}`,
      '',
      '### Прогресс по упражнениям',
      '',
      'Лучший подход — за всё время; изменение (последняя тренировка против первой) и число тренировок — за период.',
      '',
      ...(progress.length
        ? progress.map(
            (e) =>
              `- ${e.name} [${e.id}]: лучший ${bestText(e)}; изменение ${e.delta ? `${e.delta > 0 ? '+' : '−'}${num(Math.abs(e.delta))} ${UNIT_TEXT[e.deltaUnit]}` : '0'}; тренировок ${e.sessions}; последняя ${isoDate(e.lastDate)}; ${STATUS_TEXT[e.status]}`,
          )
        : ['Записанных подходов пока нет.']),
      '',
      '### Тоннаж по неделям (вес × повторы)',
      '',
      // Недели без тренировок видны по посещаемости — здесь только шум
      ...tonnage
        .filter((w) => w.workouts)
        .map(
        (w) =>
          `- неделя с ${isoDate(w.weekStart)}: ${w.tonnage} кг, тренировок ${w.workouts}`,
      ),
      '',
      '### Нагрузка по мышцам, подходов в неделю в среднем',
      '',
      'Основная мышца — 1 за подход, вспомогательная — 0,5.',
      '',
      ...loaded.map(
        (m) => `- ${m.name}: ${String(perWeek(load.get(m.id)!))}`,
      ),
      ...(idle.length
        ? [`- Без нагрузки: ${idle.map((m) => m.name.toLowerCase()).join(', ')}`]
        : []),
      '',
    ];
  }

  private async historySection(
    userId: number,
    from: Date,
    today: Date,
  ): Promise<string[]> {
    const workouts = await this.prisma.workout.findMany({
      where: {
        userId,
        status: { in: [...DONE_STATUSES] },
        date: { gte: from, lte: today },
      },
      orderBy: [{ date: 'asc' }, { id: 'asc' }],
      include: WORKOUT_INCLUDE,
    });
    return [
      '## История тренировок',
      '',
      'У упражнения: план (подходы × повторы, цель), затем фактические подходы.',
      '',
      ...(workouts.length
        ? workouts.flatMap((w) => this.workoutLines(w))
        : ['За период тренировок нет.', '']),
    ];
  }

  private async catalogSection(userId: number): Promise<string[]> {
    const exercises = await this.prisma.exercise.findMany({
      where: {
        OR: [{ status: 'CATALOG' }, { status: 'DRAFT', authorId: userId }],
      },
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        measure: true,
        equipment: true,
        weightMode: true,
        muscles: {
          where: { role: 'PRIMARY' },
          select: { muscle: { select: { name: true } } },
        },
      },
    });
    return [
      '## Справочник упражнений',
      '',
      'Для замен и добавлений бери упражнения только отсюда. Формат: `exerciseId | название | основные мышцы | инвентарь`.',
      '«(два веса)» — делают с двумя одинаковыми весами, в подходах записан вес одного. «(стороны по очереди)» — повторы записаны на одну сторону. В тоннаже то и другое считается вдвое.',
      '',
      ...exercises.map((e) =>
        [
          e.id,
          e.name,
          e.muscles.map((m) => m.muscle.name.toLowerCase()).join(', ') || '—',
          (e.equipment ? EQUIPMENT_TEXT[e.equipment] : '—') +
            (e.weightMode !== 'TOTAL' ? ` (${WEIGHT_MODE_TITLE[e.weightMode]})` : '') +
            (isTimed(e.measure) ? ', на время' : ''),
        ].join(' | '),
      ),
      '',
    ];
  }

  private async planSection(profile: SportProfile): Promise<string[]> {
    const program = profile.activeProgramId
      ? await this.prisma.program.findFirst({
          where: { id: profile.activeProgramId, ownerId: profile.userId },
          include: PROGRAM_INCLUDE,
        })
      : null;
    if (!program)
      return [
        '## План',
        '',
        'Активной программы нет — править нечего.',
        '',
      ];
    return [
      '## Как вернуть правки',
      '',
      `Меняй только JSON-блок «План» ниже и верни его целиком одним блоком \`\`\`json со схемой \`${PLAN_SCHEMA}\`. Остальной файл — только для чтения.`,
      '',
      '- `id` комплекса и упражнения не меняй: по нему приложение узнаёт ту же строку. У новых строк `id` не ставь.',
      '- Упражнение задаётся `exerciseId` из справочника выше; `name` нужен для сверки. Замена — другой `exerciseId` и его название.',
      '- `sets` — от 1 до 20. `repsMin` ≤ `repsMax`, повторов до 200.',
      '- У упражнений с `"unit": "sec"` в `repsMin`/`repsMax` секунды, а `targetWeight` всегда `null`.',
      '- `targetWeight` — вес в кг (у «два веса» — одного из них) для первого подхода ближайшей тренировки; `null` — оставить «как в прошлый раз».',
      '- `superset` — одно и то же число у упражнений, идущих подряд (минимум два); у одиночных `null`.',
      '- `warmupMinutes` — 0, 5, 10, 15 или `null` (как в профиле).',
      '- Порядок в блоке — порядок в программе. Чего в блоке нет — будет удалено из программы.',
      '- Поля `schema`, `programId`, `base` не трогай.',
      '',
      '## План',
      '',
      `Программа «${program.name}». Сейчас:`,
      '',
      ...program.complexes.flatMap((complex) => [
        `- ${complex.name}`,
        ...complex.exercises.map(
          (item) =>
            `  - ${item.exercise.name}: ${planLine(item.exercise.measure, {
              sets: item.sets,
              repsMin: item.repsMin,
              repsMax: item.repsMax,
              targetWeight:
                item.targetWeight === null ? null : Number(item.targetWeight),
            })}`,
        ),
      ]),
      '',
      '```json',
      JSON.stringify(toPlanDoc(program), null, 1),
      '```',
      '',
    ];
  }

  // ── Внутреннее ──────────────────────────────────────────────────────────

  private workoutLines(workout: WorkoutRow): string[] {
    const minutes = workout.finishedAt
      ? Math.round((+workout.finishedAt - +workout.startedAt) / 60_000)
      : 0;
    const marks = [
      minutes > 0 ? `${minutes} мин` : null,
      workout.unplanned ? 'вне расписания' : null,
      workout.status === 'AUTO_CLOSED' ? 'закрыта автоматически' : null,
      workout.mode === 'SIMPLE' ? 'отмечена без подходов' : null,
      workout.cardioName
        ? `кардио: ${workout.cardioName} ${workout.cardioMinutes} мин`
        : null,
    ].filter(Boolean);
    return [
      `### ${isoDate(workout.date)} · ${workout.complexName}${marks.length ? ` · ${marks.join(' · ')}` : ''}`,
      '',
      ...(workout.mode === 'SIMPLE'
        ? []
        : workout.exercises.map((item) => this.itemLine(item))),
      '',
    ];
  }

  private itemLine(item: ItemRow): string {
    const { measure } = item.exercise;
    const plan = planLine(measure, {
      sets: item.plannedSets,
      repsMin: item.repsMin,
      repsMax: item.repsMax,
      targetWeight:
        item.targetWeight === null ? null : Number(item.targetWeight),
    });
    const rests = exerciseRests(item.sets).filter(
      (rest): rest is number => rest !== null,
    );
    const rest = rests.length
      ? `; отдых ~${Math.round(rests.reduce((sum, r) => sum + r, 0) / rests.length)} с`
      : '';
    const fact = item.sets.length
      ? item.sets.map((set) => setText(measure, set)).join(', ') + rest
      : item.done
        ? 'сделано, подходы не записаны'
        : 'пропущено';
    const replaced = item.replacedExercise
      ? ` (вместо «${item.replacedExercise.name}»)`
      : '';
    return `- ${item.exercise.name} [${item.exerciseId}]${replaced} — план ${plan} — ${fact}`;
  }
}
