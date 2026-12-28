import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { PrismaService } from 'prisma/prisma.service';

import {
  addDays,
  btn,
  fmtRange,
  localToday,
  monthStart,
  msg,
  plural,
  weekStart,
} from '@/bot';
import { normalizeName, uploadRoot } from '@/catalog/catalog.service';
import { pairPrefix, sideSuffix, tonnageOf } from '@/catalog/weight-mode';
import { paginatePrisma } from '@/common/prisma';
import {
  ExerciseMeasure,
  Prisma,
  RepsReserve,
  SportProfile,
  WeightMode,
} from '@/generated/prisma/client';
import { MessengerMessage, strike } from '@/messengers';
import { reserveOf } from '@/workout/reserve';
import { exerciseRests } from '@/workout/workout-timing';

import { renderProgressChart } from './progress-chart';

export interface Attendance {
  done: number;
  planned: number;
  percent: number;
}

export interface MuscleLoad {
  name: string;
  sets: number;
}

const FORGOTTEN_DAYS = 14;
const CHART_POINTS = 30;
const SPARK_POINTS = 12;
/** «Стоит»: за столько дней ≥2 тренировки с упражнением, и ни одна не побила прежний лучший подход. */
const STALL_DAYS = 21;
const DONE_STATUSES = ['FINISHED', 'AUTO_CLOSED'] as const;

const num = (value: number): string => String(Number(value.toFixed(1)));
const round1 = (value: number): number => Math.round(value * 10) / 10;

/** В чём считается прогресс упражнения: вес или, если веса нет, повторы; на время — секунды. */
export type ProgressUnit = 'kg' | 'reps' | 'sec' | 'min';

export type ProgressStatus = 'growing' | 'flat' | 'stalled' | 'idle';

/** Лучший подход тренировки. value — что рисуем на графике: кг, повторы, секунды или минуты. */
export interface BestSet {
  weight: number;
  reps: number;
  value: number;
}

export interface ProgressPoint extends BestSet {
  date: Date;
}

export interface Progress {
  unit: ProgressUnit;
  points: ProgressPoint[];
}

/** Прогресс упражнения за период: для списка и шапки страницы упражнения. */
export interface ExerciseProgress {
  id: number;
  name: string;
  unit: ProgressUnit;
  weightMode: WeightMode;
  /** Лучший подход за всё время */
  best: BestSet;
  /** Лучший подход за период; null — в периоде не делали */
  periodBest: BestSet | null;
  /** Изменение за период: последняя тренировка против первой, со знаком; 0 — без изменений или точка одна */
  delta: number;
  /** В чём изменение: у упражнения с весом — повторы, если вес не менялся */
  deltaUnit: ProgressUnit;
  sessions: number;
  lastDate: Date;
  status: ProgressStatus;
  /** Пора прибавить вес: в последней тренировке все рабочие подходы — на верхней границе повторов */
  raise: boolean;
  spark: number[];
}

/** Расчётный 1ПМ и подход, по которому он посчитан. */
export interface E1rm {
  value: number;
  weight: number;
  reps: number;
}

export interface RecordEntry {
  date: Date;
  exerciseId: number;
  name: string;
  unit: ProgressUnit;
  weightMode: WeightMode;
  set: BestSet;
  previous: BestSet;
}

interface ProgressRow {
  workout: { date: Date };
  sets: SetRow[];
  /** Номер суперсета в тренировке; null — обычные подходы, с ними суперсет не сравнивается */
  superset: number | null;
}

/** Строка истории упражнения: подходы со временем — для отдыха между ними. */
interface SessionRow extends ProgressRow {
  id: number;
  sets: (SetRow & { doneAt: Date | null; workSeconds: number | null })[];
}

interface HistoryRow extends ProgressRow {
  id: number;
  exerciseId: number;
  repsMax: number;
  exercise: {
    name: string;
    measure: ExerciseMeasure;
    weightMode: WeightMode;
  };
}

const UNIT_SHORT: Record<ProgressUnit, string> = {
  kg: 'кг',
  reps: 'повт.',
  sec: 'с',
  min: 'мин',
};
const UNIT_AXIS: Record<ProgressUnit, string> = {
  kg: 'вес лучшего подхода, кг',
  reps: 'максимум повторов в подходе',
  sec: 'лучшее время подхода, с',
  min: 'лучшее время подхода, мин',
};

/** Статистика: агрегирующие запросы без таблиц-кэшей — объёмы малы (раздел 27 ТЗ). */
@Injectable()
export class StatsService {
  private readonly logger = new Logger(`📊 ${StatsService.name}`);

  constructor(private readonly prisma: PrismaService) {}

  // ── Посещаемость ────────────────────────────────────────────────────────

  /**
   * Выполненные / запланированные за период [from, to]. В знаменателе — DONE, MISSED и PENDING
   * с датой до сегодня; PAUSED и разовые перенесённые дни не входят. Не больше 100%.
   */
  public async attendance(
    userId: number,
    from: Date,
    to: Date,
    today: Date,
  ): Promise<Attendance> {
    const days = await this.prisma.planDay.findMany({
      where: { userId, type: 'PLANNED', date: { gte: from, lte: to } },
      select: { status: true, date: true },
    });
    return attendanceOf(days, today);
  }

  /**
   * Посещаемость по неделям, от старых к новым: weeks недель, последняя — текущая (current — её понедельник).
   * Один запрос на весь срок: год по неделям иначе стоил бы 52 запроса.
   */
  public async attendanceWeekly(
    userId: number,
    current: Date,
    weeks: number,
    today: Date,
  ): Promise<({ weekStart: Date } & Attendance)[]> {
    const first = addDays(current, -7 * (weeks - 1));
    const days = await this.prisma.planDay.findMany({
      where: {
        userId,
        type: 'PLANNED',
        date: { gte: first, lte: addDays(current, 6) },
      },
      select: { status: true, date: true },
    });
    return Array.from({ length: weeks }, (_, i) => {
      const monday = addDays(first, 7 * i);
      const sunday = addDays(monday, 6);
      return {
        weekStart: monday,
        ...attendanceOf(
          days.filter((d) => d.date >= monday && d.date <= sunday),
          today,
        ),
      };
    });
  }

  // ── Нагрузка ────────────────────────────────────────────────────────────

  /**
   * Подходы на группу мышц за период: основная мышца — 1 за подход, вспомогательная — 0,5.
   * Детальный режим — фактические подходы, простой — плановые.
   */
  public async muscleLoad(
    userId: number,
    from: Date,
    to: Date,
  ): Promise<Map<number, number>> {
    const items = await this.prisma.workoutExercise.findMany({
      where: {
        done: true,
        workout: {
          userId,
          status: { in: [...DONE_STATUSES] },
          date: { gte: from, lte: to },
        },
      },
      select: {
        plannedSets: true,
        workout: { select: { mode: true } },
        _count: { select: { sets: true } },
        exercise: {
          select: { muscles: { select: { muscleId: true, role: true } } },
        },
      },
    });
    const load = new Map<number, number>();
    for (const item of items) {
      const sets =
        item.workout.mode === 'DETAILED' ? item._count.sets : item.plannedSets;
      for (const muscle of item.exercise.muscles)
        load.set(
          muscle.muscleId,
          (load.get(muscle.muscleId) ?? 0) +
            sets * (muscle.role === 'PRIMARY' ? 1 : 0.5),
        );
    }
    return load;
  }

  // ── Сводка ──────────────────────────────────────────────────────────────

  /** Текст сводки за неделю, в которую попадает today: общий для /stats, воскресной сводки и друга. */
  public async summaryLines(
    profile: SportProfile,
    options: { withMonth?: boolean } = {},
  ): Promise<string[]> {
    const userId = profile.userId;
    const today = localToday(profile.timeZone);
    const monday = weekStart(today);
    const sunday = addDays(monday, 6);
    const muscles = await this.prisma.muscle.findMany({
      orderBy: { bodyOrder: 'asc' },
    });
    const [week, weekLoad, recentLoad, fresh] = await Promise.all([
      this.attendance(userId, monday, sunday, today),
      this.muscleLoad(userId, monday, sunday),
      this.muscleLoad(userId, addDays(today, -(FORGOTTEN_DAYS - 1)), today),
      this.prisma.sportProfile.findUniqueOrThrow({
        where: { userId },
        select: { currentStreak: true, bestStreak: true },
      }),
    ]);

    const lines = [
      `🗓 Неделя ${fmtRange(monday, sunday)}`,
      `🏋️ Тренировок: ${week.done} из ${week.planned}${week.planned ? ` (${week.percent}%)` : ''}`,
    ];
    if (options.withMonth) {
      const month = await this.attendance(
        userId,
        monthStart(today),
        today,
        today,
      );
      lines.push(
        `📅 За месяц: ${month.done} из ${month.planned}${month.planned ? ` (${month.percent}%)` : ''}`,
      );
    }
    lines.push(
      `🔥 Серия: ${fresh.currentStreak}, 🏆 рекорд: ${fresh.bestStreak}`,
      '',
    );

    const loaded = muscles
      .filter((m) => (weekLoad.get(m.id) ?? 0) > 0)
      .sort((a, b) => (weekLoad.get(b.id) ?? 0) - (weekLoad.get(a.id) ?? 0));
    lines.push(
      '💪 Подходы по мышцам:',
      loaded.length
        ? loaded
            .map(
              (m) =>
                `${m.name.toLowerCase()} — ${num(weekLoad.get(m.id) ?? 0)}`,
            )
            .join(', ')
        : 'за эту неделю подходов нет',
    );
    const forgotten = muscles.filter((m) => !(recentLoad.get(m.id) ?? 0));
    // Пока тренировок не было совсем, «забыто всё» — шум, а не подсказка
    if (forgotten.length && forgotten.length < muscles.length)
      lines.push(
        `😴 Забыто: ${forgotten.map((m) => strike(m.name.toLowerCase())).join(', ')}`,
      );
    return lines;
  }

  public async weeklySummary(profile: SportProfile): Promise<MessengerMessage> {
    const lines = await this.summaryLines(profile);
    // Сначала что получилось, потом цифры; в конце — цель на новую неделю
    const planned = profile.trainingDays.length;
    const done = Number(
      lines.find((l) => l.startsWith('🏋️'))?.match(/Тренировок: (\d+)/)?.[1] ??
        0,
    );
    const intro = done
      ? `Неделя позади: тренировок — ${done}. Это уже результат 💪`
      : 'Неделя без тренировок — бывает. Новая начнётся с понедельника.';
    const goal = planned ? `🎯 На новую неделю по плану: ${planned}.` : null;
    return msg([intro, '', ...lines, ...(goal ? [goal] : [])].join('\n'), [
      [btn('📈 Прогресс', 'ss:prog')],
    ]);
  }

  // ── Прогресс весов ──────────────────────────────────────────────────────

  /**
   * Точки прогресса упражнения: в кг или, у упражнений без веса, в повторах. До 30 последних.
   * Суперсет не в счёт, пока есть обычные подходы: по графику бота сравнивают «было → стало».
   */
  public async progressPoints(
    userId: number,
    exerciseId: number,
  ): Promise<Progress> {
    const rows = await this.historyRows(userId, { exerciseId });
    const { unit } = progressOf(rows, rows[0]?.exercise.measure ?? 'REPS');
    const points = pointsOf(splitRows(rows, unit).main, unit);
    return { unit, points: points.slice(-CHART_POINTS) };
  }

  /**
   * Прогресс по упражнениям за период: лучший подход, рост, статус «стоит» / «не делали».
   * muscleId — только упражнения, где мышца основная: иначе у трицепса окажется весь жим.
   */
  public async progressList(
    userId: number,
    options: {
      from: Date;
      today: Date;
      muscleId?: number;
      status?: 'growing' | 'stalled';
      search?: string;
      limit?: number;
    },
  ): Promise<ExerciseProgress[]> {
    const { from, today, muscleId, status, search, limit } = options;
    const rows = await this.historyRows(userId, {
      exercise: {
        ...(muscleId && {
          muscles: { some: { muscleId, role: 'PRIMARY' } },
        }),
        ...(search && {
          nameNormalized: { contains: normalizeName(search) },
        }),
      },
    });
    const list = [...groupByExercise(rows).values()]
      .map((group) => summarize(group, from, today))
      .filter((e): e is ExerciseProgress => !!e)
      .filter((e) => !status || e.status === status)
      // Основа программы — сверху, давно заброшенные — в конце
      .sort(
        (a, b) =>
          Number(a.status === 'idle') - Number(b.status === 'idle') ||
          b.sessions - a.sessions ||
          a.name.localeCompare(b.name, 'ru'),
      );
    this.logger.debug(
      `Прогресс упражнений: userId=${userId}, muscleId=${muscleId ?? '-'}, status=${status ?? '-'}, найдено=${list.length}`,
    );
    return limit ? list.slice(0, limit) : list;
  }

  /** Прогресс одного упражнения: шапка, точки периода и, по запросу, расчётный 1ПМ. */
  public async exerciseProgress(
    userId: number,
    exerciseId: number,
    options: { from: Date; today: Date; addE1rm?: boolean },
  ): Promise<{
    name: string;
    summary: ExerciseProgress | null;
    unit: ProgressUnit;
    weightMode: WeightMode;
    points: ProgressPoint[];
    supersetPoints: ProgressPoint[];
    e1rm?: {
      current: E1rm | null;
      best: E1rm | null;
      points: { date: Date; value: number }[];
    };
  }> {
    const { from, today, addE1rm } = options;
    const [exercise, rows] = await Promise.all([
      this.prisma.exercise.findUnique({
        where: { id: exerciseId },
        select: { name: true, measure: true, weightMode: true },
      }),
      this.historyRows(userId, { exerciseId }),
    ]);
    if (!exercise) throw new NotFoundException('Упражнение не найдено.');
    const { unit } = progressOf(rows, exercise.measure);
    const { main, superset } = splitRows(rows, unit);
    const inPeriod = (list: HistoryRow[]) =>
      pointsOf(list, unit).filter((p) => p.date >= from);
    const result = {
      name: exercise.name,
      summary: rows.length ? summarize(rows, from, today) : null,
      unit,
      weightMode: exercise.weightMode,
      points: inPeriod(main),
      supersetPoints: inPeriod(superset),
    };
    // 1ПМ считается только по весу: у упражнений без веса и на время его нет
    if (!addE1rm || unit !== 'kg') return result;
    const e1rm = main.flatMap((r) => {
      const estimate = e1rmOf(r.sets);
      return estimate ? [{ date: r.workout.date, ...estimate }] : [];
    });
    const period = e1rm.filter((p) => p.date >= from);
    const best = period.length
      ? period.reduce((top, p) => (p.value > top.value ? p : top))
      : null;
    return {
      ...result,
      e1rm: {
        current: e1rm.at(-1) ?? null,
        best,
        points: period.map(({ date, value }) => ({ date, value })),
      },
    };
  }

  /** История тренировок с упражнением, новые сверху: все подходы, какой из них лучший, был ли рекорд. */
  public async sessions(
    userId: number,
    exerciseId: number,
    page: number,
    limit: number,
  ) {
    const where = {
      exerciseId,
      sets: { some: {} },
      workout: { userId, status: { in: [...DONE_STATUSES] } },
    };
    const [rows, result] = await Promise.all([
      this.historyRows(userId, { exerciseId }),
      paginatePrisma(this.prisma.workoutExercise, {
        page,
        limit,
        where,
        orderBy: [{ workout: { date: 'desc' } }, { id: 'desc' }],
        include: {
          workout: { select: { date: true } },
          sets: {
            orderBy: { number: 'asc' },
            select: {
              weight: true,
              reps: true,
              doneAt: true,
              workSeconds: true,
            },
          },
        },
      }),
    ]);
    const unit = progressOf(rows, rows[0]?.exercise.measure ?? 'REPS').unit;
    const records = recordRows(splitRows(rows, unit).main, unit);
    return {
      meta: result.meta,
      items: (result.items as unknown as SessionRow[]).map((r) => {
        const rests = exerciseRests(r.sets);
        return {
          id: r.id,
          date: r.workout.date,
          superset: r.superset !== null,
          sets: r.sets.map((s, index) => ({
            weight: Number(s.weight),
            reps: s.reps,
            restBeforeSeconds: rests[index],
          })),
          bestIndex: bestIndexOf(r.sets, unit),
          isRecord: records.has(r.id),
        };
      }),
    };
  }

  /**
   * Лента личных рекордов, новые сверху: та же логика, что у рекордов в итоге тренировки.
   * from — только рекорды с этой даты; сравниваются они всё равно со всей историей.
   */
  public async recordsFeed(
    userId: number,
    options: { from?: Date; limit?: number } = {},
  ): Promise<RecordEntry[]> {
    const { from, limit } = options;
    const rows = await this.historyRows(userId);
    const feed: RecordEntry[] = [];
    for (const [exerciseId, group] of groupByExercise(rows)) {
      const { unit } = progressOf(group, group[0].exercise.measure);
      const points = pointsOf(splitRows(group, unit).main, unit);
      let top: ProgressPoint | null = null;
      for (const point of points) {
        if (top && betterSet(point, top) && (!from || point.date >= from))
          feed.push({
            date: point.date,
            exerciseId,
            name: group[0].exercise.name,
            unit,
            weightMode: group[0].exercise.weightMode,
            set: point,
            previous: top,
          });
        if (!top || betterSet(point, top)) top = point;
      }
    }
    feed.sort((a, b) => b.date.getTime() - a.date.getTime());
    this.logger.debug(
      `Лента рекордов: userId=${userId}, рекордов=${feed.length}`,
    );
    return limit ? feed.slice(0, limit) : feed;
  }

  /**
   * Упражнения, по которым есть хотя бы две точки прогресса, и в чём он считается.
   * Точки те же, что на графике: в кг — только тренировки с весом, суперсет — пока нет обычных.
   */
  public async progressExercises(
    userId: number,
  ): Promise<{ id: number; name: string; unit: ProgressUnit }[]> {
    const rows = await this.historyRows(userId);
    return [...groupByExercise(rows)]
      .flatMap(([id, group]) => {
        const { name, measure } = group[0].exercise;
        const { unit } = progressOf(group, measure);
        return pointsOf(splitRows(group, unit).main, unit).length >= 2
          ? [{ id, name, unit }]
          : [];
      })
      .sort((a, b) => a.name.localeCompare(b.name, 'ru'));
  }

  /**
   * График прогресса PNG во временный файл. @returns путь и подпись; null — точек меньше двух.
   * Файл удаляет вызывающий после отправки.
   */
  public async progressChart(
    userId: number,
    exerciseId: number,
  ): Promise<{ file: string; caption: string } | null> {
    const { unit, points } = await this.progressPoints(userId, exerciseId);
    if (points.length < 2) return null;
    const exercise = await this.prisma.exercise.findUnique({
      where: { id: exerciseId },
      select: { name: true, weightMode: true },
    });
    const name = exercise?.name ?? 'Упражнение';
    const mode = exercise?.weightMode ?? 'TOTAL';
    const png = renderProgressChart(name, points, UNIT_AXIS[unit]);
    const dir = path.join(uploadRoot(), 'tmp');
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(
      dir,
      `progress-${userId}-${exerciseId}-${Date.now()}.png`,
    );
    fs.writeFileSync(file, png);
    this.logger.debug(
      `График построен: userId=${userId}, exerciseId=${exerciseId}, unit=${unit}`,
    );
    const first = points[0];
    const last = points.at(-1)!;
    return {
      file,
      caption: `📈 ${name}: ${setText(first, unit, mode)} → ${setText(last, unit, mode)} за ${points.length} ${plural(points.length, 'тренировку', 'тренировки', 'тренировок')}`,
    };
  }

  // ── Рекорды ─────────────────────────────────────────────────────────────

  /**
   * Личные рекорды тренировки: лучший подход лучше, чем во всех более ранних тренировках —
   * больше вес или столько же, но больше повторов. Первый раз — не рекорд, иначе первая
   * тренировка целиком из «рекордов».
   * Обычные подходы сравниваются с обычными, суперсет — только пока обычных у упражнения не было.
   */
  public async records(
    userId: number,
    workout: {
      id: number;
      startedAt: Date;
      exercises: {
        exerciseId: number;
        exercise: { name: string; measure: ExerciseMeasure };
        sets: { weight: unknown; reps: number }[];
        superset: number | null;
      }[];
    },
  ): Promise<PersonalRecord[]> {
    // Одно упражнение и в суперсете, и отдельно — это два разных сравнения
    const today = new Map<
      string,
      {
        exerciseId: number;
        name: string;
        measure: ExerciseMeasure;
        superset: boolean;
        sets: SetRow[];
      }
    >();
    for (const item of workout.exercises) {
      if (!item.sets.length) continue;
      const superset = item.superset !== null;
      const key = `${item.exerciseId}:${superset}`;
      const entry = today.get(key) ?? {
        exerciseId: item.exerciseId,
        name: item.exercise.name,
        measure: item.exercise.measure,
        superset,
        sets: [],
      };
      entry.sets.push(...item.sets);
      today.set(key, entry);
    }
    if (!today.size) return [];

    const history = await this.prisma.workoutExercise.findMany({
      where: {
        exerciseId: { in: [...today.values()].map((e) => e.exerciseId) },
        sets: { some: {} },
        workout: {
          userId,
          id: { not: workout.id },
          status: { in: [...DONE_STATUSES] },
          startedAt: { lt: workout.startedAt },
        },
      },
      select: {
        exerciseId: true,
        superset: true,
        sets: { select: { weight: true, reps: true } },
      },
    });

    const records: PersonalRecord[] = [];
    for (const { exerciseId, name, measure, superset, sets } of today.values()) {
      const earlier = comparableRows(
        history.filter((h) => h.exerciseId === exerciseId),
      );
      const before = earlier
        .filter((h) => (h.superset !== null) === superset)
        .flatMap((h) => h.sets);
      if (!before.length) continue;
      const unit = unitOf([...before, ...sets], measure);
      const best = bestSetOf(sets, unit);
      const previous = bestSetOf(before, unit);
      // Подходов с весом раньше не было — сравнивать не с чем
      if (!previous || !best || !betterSet(best, previous)) continue;
      records.push({
        exerciseId,
        name,
        unit,
        value: best.value,
        reps: best.reps,
        previous: previous.value,
        previousReps: previous.reps,
      });
    }
    this.logger.debug(
      `Рекорды тренировки: userId=${userId}, workoutId=${workout.id}, рекордов=${records.length}`,
    );
    return records;
  }

  // ── Тоннаж ──────────────────────────────────────────────────────────────

  /**
   * Рекорд тоннажа: тренировка тяжелее любой более ранней. Первая тренировка и тренировки
   * без веса — не рекорд, иначе первый же подход «побивал бы» ноль.
   * @returns прежний лучший тоннаж или null, если рекорда нет
   */
  public async tonnageRecord(
    userId: number,
    workout: { id: number; startedAt: Date },
    tonnage: number,
  ): Promise<{ previous: number } | null> {
    if (tonnage <= 0) return null;
    const before = await this.workoutTonnages(userId, {
      id: { not: workout.id },
      startedAt: { lt: workout.startedAt },
    });
    const previous = Math.max(0, ...before.map((w) => w.tonnage));
    if (previous <= 0 || tonnage <= previous) return null;
    this.logger.debug(
      `Рекорд тоннажа: userId=${userId}, workoutId=${workout.id}, было=${previous}, стало=${tonnage}`,
    );
    return { previous };
  }

  /**
   * Тоннаж по неделям, от старых к новым: weeks недель, последняя — текущая.
   * workouts — тренировки с поднятым весом: подпись «за N тренировок» стоит под тоннажем.
   */
  public async tonnageWeekly(
    userId: number,
    current: Date,
    weeks: number,
  ): Promise<
    {
      weekStart: Date;
      tonnage: number;
      workouts: number;
      minutes: number;
      timed: number;
    }[]
  > {
    const first = addDays(current, -7 * (weeks - 1));
    const rows = await this.workoutTonnages(userId, {
      date: { gte: first, lte: addDays(current, 6) },
    });
    return Array.from({ length: weeks }, (_, i) => {
      const monday = addDays(first, 7 * i);
      const inWeek = rows.filter(
        (w) => w.date >= monday && w.date <= addDays(monday, 6),
      );
      return {
        weekStart: monday,
        tonnage: inWeek.reduce((sum, w) => sum + w.tonnage, 0),
        workouts: inWeek.filter((w) => w.tonnage > 0).length,
        minutes: inWeek.reduce((sum, w) => sum + (w.minutes ?? 0), 0),
        timed: inWeek.filter((w) => w.minutes != null).length,
      };
    });
  }

  // ── Внутреннее ──────────────────────────────────────────────────────────

  /** Завершённые тренировки с тоннажем (вес × повторы, кг) — как в итоге тренировки. */
  private async workoutTonnages(
    userId: number,
    where: Prisma.WorkoutWhereInput,
  ): Promise<{ date: Date; tonnage: number; minutes: number | null }[]> {
    const rows = await this.prisma.workout.findMany({
      where: { ...where, userId, status: { in: [...DONE_STATUSES] } },
      select: {
        date: true,
        status: true,
        startedAt: true,
        finishedAt: true,
        exercises: {
          select: {
            exercise: { select: { weightMode: true } },
            sets: { select: { weight: true, reps: true } },
          },
        },
      },
    });
    return rows.map((w) => ({
      date: w.date,
      tonnage: tonnageOf(w.exercises),
      minutes: timedMinutes(w),
    }));
  }

  /** Все тренировки пользователя с подходами по упражнениям, от старых к новым. */
  private historyRows(
    userId: number,
    where: Prisma.WorkoutExerciseWhereInput = {},
  ): Promise<HistoryRow[]> {
    return this.prisma.workoutExercise.findMany({
      where: {
        ...where,
        sets: { some: {} },
        workout: { userId, status: { in: [...DONE_STATUSES] } },
      },
      orderBy: [{ workout: { date: 'asc' } }, { id: 'asc' }],
      select: {
        id: true,
        exerciseId: true,
        repsMax: true,
        superset: true,
        exercise: { select: { name: true, measure: true, weightMode: true } },
        workout: { select: { date: true } },
        sets: {
          orderBy: { number: 'asc' },
          select: { weight: true, reps: true, reserve: true },
        },
      },
    });
  }
}

type SetRow = { weight: unknown; reps: number; reserve?: RepsReserve | null };

/** Посещаемость по дням плана: сделано, сколько дней уже прошло, процент (не больше 100). */
function attendanceOf(
  days: { status: string; date: Date }[],
  today: Date,
): Attendance {
  const done = days.filter((d) => d.status === 'DONE').length;
  const planned =
    done +
    days.filter(
      (d) =>
        d.status === 'MISSED' || (d.status === 'PENDING' && d.date < today),
    ).length;
  return {
    done,
    planned,
    percent: planned ? Math.min(100, Math.round((done / planned) * 100)) : 0,
  };
}

export interface PersonalRecord {
  exerciseId: number;
  name: string;
  unit: ProgressUnit;
  value: number;
  /** Повторы лучшего подхода: при том же весе рекорд — это больше повторов */
  reps: number;
  previous: number;
  previousReps: number;
}

/** Подход a лучше b: больше вес, при равном весе — больше повторов. Без веса сравниваются повторы. */
export function betterSet(a: BestSet, b: BestSet): boolean {
  return a.weight !== b.weight ? a.weight > b.weight : a.reps > b.reps;
}

/** Лучший подход: по весу (без нулевых) и повторам, без веса — по повторам или времени. null — сравнивать не с чем. */
function bestSetOf(sets: SetRow[], unit: ProgressUnit): BestSet | null {
  const index = bestIndexOf(sets, unit);
  if (index < 0) return null;
  const set = sets[index];
  return unit === 'kg'
    ? { weight: Number(set.weight), reps: set.reps, value: Number(set.weight) }
    : { weight: 0, reps: set.reps, value: fromSeconds(unit, set.reps) };
}

/** Номер лучшего подхода в тренировке; -1 — подходов с весом нет. */
function bestIndexOf(sets: SetRow[], unit: ProgressUnit): number {
  // Без веса вес не сравниваем: случайные «2,5 кг» в отжиманиях не должны перебить повторы
  const asSet = (s: SetRow): BestSet => ({
    weight: unit === 'kg' ? Number(s.weight) : 0,
    reps: s.reps,
    value: 0,
  });
  let best = -1;
  sets.forEach((s, i) => {
    if (unit === 'kg' && Number(s.weight) <= 0) return;
    if (best < 0 || betterSet(asSet(s), asSet(sets[best]))) best = i;
  });
  return best;
}

/** В чём прогресс упражнения: на время — секунды или минуты, был хоть один вес — кг, иначе повторы. */
function unitOf(sets: SetRow[], measure: ExerciseMeasure): ProgressUnit {
  return (
    timedUnit(measure) ??
    (sets.some((s) => Number(s.weight) > 0) ? 'kg' : 'reps')
  );
}

/** Подход текстом для бота: «60 кг × 10», без веса — «12 повт.». */
function setText(set: BestSet, unit: ProgressUnit, mode: WeightMode): string {
  return unit === 'kg'
    ? `${pairPrefix(mode)}${num(set.weight)} кг × ${set.reps}${sideSuffix(mode)}`
    : `${num(set.value)} ${UNIT_SHORT[unit]}`;
}

/**
 * Расчётный 1ПМ тренировки по Эпли: вес × (1 + повт/30), лучший из подходов, и подход, по которому
 * он посчитан: на многоповторных подходах оценка грубее, клиент об этом предупреждает. null — подходов с весом нет.
 */
function e1rmOf(sets: SetRow[]): E1rm | null {
  let best: E1rm | null = null;
  for (const s of sets) {
    const weight = Number(s.weight);
    if (weight <= 0 || s.reps <= 0) continue;
    // Один повтор — это и есть максимум, формула дала бы лишние 3%
    const value = round1(s.reps === 1 ? weight : weight * (1 + s.reps / 30));
    if (!best || value > best.value) best = { value, weight, reps: s.reps };
  }
  return best;
}

/** Строки истории по упражнениям, порядок внутри — как пришёл (от старых к новым). */
function groupByExercise(rows: HistoryRow[]): Map<number, HistoryRow[]> {
  const groups = new Map<number, HistoryRow[]>();
  for (const row of rows)
    groups.set(row.exerciseId, [...(groups.get(row.exerciseId) ?? []), row]);
  return groups;
}

/** Лучшая точка ряда по betterSet. */
function topOf(points: ProgressPoint[]): ProgressPoint {
  return points.reduce((top, p) => (betterSet(p, top) ? p : top));
}

/**
 * Изменение за период: последняя тренировка против первой, со знаком — спад виден так же, как рост
 * (с лучшей точкой вместо последней пик в середине периода выглядел бы ростом). Так же считается
 * тренд расчётного 1ПМ. У упражнения с весом, если вес не менялся, изменение — в повторах:
 * иначе +2 повтора на том же весе выглядели бы как «0 кг».
 */
function deltaOf(
  points: ProgressPoint[],
  unit: ProgressUnit,
): { delta: number; deltaUnit: ProgressUnit } {
  if (points.length < 2) return { delta: 0, deltaUnit: unit };
  const first = points[0];
  const last = points.at(-1)!;
  if (unit === 'kg' && last.weight === first.weight)
    return { delta: last.reps - first.reps, deltaUnit: 'reps' };
  return { delta: round1(last.value - first.value), deltaUnit: unit };
}

/** Строки тренировок, где лучший подход побил все более ранние. Первая тренировка — не рекорд. */
function recordRows(rows: HistoryRow[], unit: ProgressUnit): Set<number> {
  const result = new Set<number>();
  let top: BestSet | null = null;
  for (const row of rows) {
    const best = bestSetOf(row.sets, unit);
    if (!best) continue;
    if (top && betterSet(best, top)) result.add(row.id);
    if (!top || betterSet(best, top)) top = best;
  }
  return result;
}

/** Сводка упражнения за период [from, today]; null — точек нет (например, только подходы без веса). */
function summarize(
  rows: HistoryRow[],
  from: Date,
  today: Date,
): ExerciseProgress | null {
  const all = progressOf(rows, rows[0].exercise.measure);
  if (!all.points.length) return null;
  const { unit } = all;
  const { main } = splitRows(rows, unit);
  const points = pointsOf(main, unit);
  const period = points.filter((p) => p.date >= from);
  // Тренировки и давность — по всем: суперсет тоже «делали»
  const done = all.points.filter((p) => p.date >= from);
  const { delta, deltaUnit } = deltaOf(period, unit);
  const top = topOf(points);
  const periodTop = period.length ? topOf(period) : null;
  return {
    id: rows[0].exerciseId,
    name: rows[0].exercise.name,
    unit,
    weightMode: rows[0].exercise.weightMode,
    best: { weight: top.weight, reps: top.reps, value: top.value },
    periodBest: periodTop && {
      weight: periodTop.weight,
      reps: periodTop.reps,
      value: periodTop.value,
    },
    delta,
    deltaUnit,
    sessions: done.length,
    lastDate: all.points.at(-1)!.date,
    status: done.length ? statusOf(points, delta, today) : 'idle',
    raise: period.length > 0 && raiseOf(main.at(-1)!, unit),
    spark: period.slice(-SPARK_POINTS).map((p) => sparkOf(p, unit)),
  };
}

/**
 * «Не делали» — в периоде пусто, это решает summarize: суперсет тоже считается. «Стоит» — за STALL_DAYS ≥2 тренировки, и ни одна не побила
 * лучший подход до них: считаем по тренировкам, иначе редкое упражнение «стояло» бы всегда.
 */
function statusOf(
  points: ProgressPoint[],
  delta: number,
  today: Date,
): ProgressStatus {
  const since = addDays(today, -(STALL_DAYS - 1));
  const recent = points.filter((p) => p.date >= since);
  const before = points.filter((p) => p.date < since);
  if (recent.length >= 2 && before.length) {
    const top = topOf(before);
    if (!recent.some((p) => betterSet(p, top))) return 'stalled';
  }
  return delta > 0 ? 'growing' : 'flat';
}

/**
 * Пора прибавить вес — двойная прогрессия, как подсказка цели на тренировке (lib/strength nextTarget):
 * во всех подходах с самым тяжёлым весом взят верх диапазона повторов. Разминочные подходы не в счёт.
 */
function raiseOf(row: HistoryRow, unit: ProgressUnit): boolean {
  if (unit !== 'kg') return false;
  const top = Math.max(...row.sets.map((s) => Number(s.weight)));
  if (top <= 0) return false;
  // Большой запас — вес лёгкий, прибавлять можно и не добрав повторы: как add-weight-easy у nextTarget
  if (reserveOf(row.sets) === 'MANY') return true;
  return row.sets
    .filter((s) => Number(s.weight) === top)
    .every((s) => s.reps >= row.repsMax);
}

/**
 * Значение мини-графика: у упражнения с весом — расчётный максимум по Эпли. По одному весу линия
 * стояла бы ровно рядом с «+2 повт.».
 */
function sparkOf(point: ProgressPoint, unit: ProgressUnit): number {
  return unit === 'kg'
    ? round1(point.weight * (1 + point.reps / 30))
    : point.value;
}

/** Тренировка короче — случайное нажатие, длиннее — забыли закрыть: в среднюю длительность не идут. */
const TIMED_MINUTES = { min: 5, max: 300 };

/**
 * Длительность тренировки, мин; null — времени верить нельзя: закрыта автоматически (конец —
 * момент крона) или внесена вручную (начало и конец совпадают).
 */
function timedMinutes(workout: {
  status: string;
  startedAt: Date;
  finishedAt: Date | null;
}): number | null {
  if (workout.status !== 'FINISHED' || !workout.finishedAt) return null;
  const minutes = Math.round(
    (workout.finishedAt.getTime() - workout.startedAt.getTime()) / 60_000,
  );
  return minutes >= TIMED_MINUTES.min && minutes <= TIMED_MINUTES.max
    ? minutes
    : null;
}

/** Единица прогресса упражнения на время: удержание — секунды, кардио — минуты. null — не на время. */
function timedUnit(measure: ExerciseMeasure): ProgressUnit | null {
  return measure === 'MINUTES' ? 'min' : measure === 'TIME' ? 'sec' : null;
}

/** Секунды подхода в единице прогресса: у кардио минуты с одним знаком. */
function fromSeconds(unit: ProgressUnit | null, value: number): number {
  return unit === 'min' ? Math.round(value / 6) / 10 : value;
}

/**
 * Прогресс по тренировкам упражнения: точка — лучший подход тренировки. Был хоть один подход
 * с весом — тренировки без веса пропускаем: «0 кг» на графике читается как провал. Веса не было
 * никогда (отжимания на брусьях, подтягивания) — лучший подход по повторам.
 */
function progressOf(rows: ProgressRow[], measure: ExerciseMeasure): Progress {
  const unit = unitOf(
    rows.flatMap((r) => r.sets),
    measure,
  );
  return { unit, points: pointsOf(rows, unit) };
}

function pointsOf(rows: ProgressRow[], unit: ProgressUnit): ProgressPoint[] {
  return rows.flatMap((r) => {
    const best = bestSetOf(r.sets, unit);
    return best ? [{ date: r.workout.date, ...best }] : [];
  });
}

/**
 * С чем сравнивать: в суперсете вес берут меньше, и рядом с обычными такие подходы читались бы
 * как спад. Были обычные — только их; делали только в суперсете — остаётся он.
 */
function comparableRows<T extends { superset: number | null }>(rows: T[]): T[] {
  const regular = rows.filter((r) => r.superset === null);
  return regular.length ? regular : rows;
}

/**
 * Строки для сравнений (тренд, дельта, 1ПМ, рекорды) и отдельная серия суперсета. Обычных
 * с результатом нет — суперсет и есть основная серия, второй нет.
 */
function splitRows<T extends ProgressRow>(rows: T[], unit: ProgressUnit) {
  const regular = rows.filter(
    (r) => r.superset === null && bestSetOf(r.sets, unit),
  );
  return regular.length
    ? { main: regular, superset: rows.filter((r) => r.superset !== null) }
    : { main: rows, superset: [] as T[] };
}
