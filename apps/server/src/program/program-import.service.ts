import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate, ValidationError } from 'class-validator';
import { PrismaService } from 'prisma/prisma.service';

import { localToday } from '@/bot/bot-time';
import { normalizeName } from '@/catalog/catalog.service';
import { isTimed, MEASURE_LIMITS } from '@/catalog/measure';
import { Prisma } from '@/generated/prisma/client';
import { stampFields } from '@/sync/field-stamps';

import { PlanComplexDto } from './dto/plan/plan-complex.dto';
import { PlanDocDto } from './dto/plan/plan-doc.dto';
import { PlanExerciseDto } from './dto/plan/plan-exercise.dto';
import { ProgramImportComplexResponseDto } from './dto/program-import-complex.response.dto';
import { ProgramImportExerciseResponseDto } from './dto/program-import-exercise.response.dto';
import { ProgramImportReportResponseDto } from './dto/program-import-report.response.dto';
import { PLAN_SCHEMA, planLine, weightNumber } from './program-plan';
import {
  PROGRAM_INCLUDE,
  ProgramFull,
  ProgramService,
} from './program.service';
import { normalizeSupersets, supersetError, supersetLetter } from './superset';
import { WARMUP_MINUTES } from './warmup';

const NAME_MAX = 60;
const SETS_MAX = 20;
const WEIGHT_MAX = 999;
/** Цель заметно выше прошлого результата — показываем предупреждение, а не молча принимаем. */
const JUMP_RATIO = 1.1;
const DONE_STATUSES = ['FINISHED', 'AUTO_CLOSED'] as const;

const EXERCISE_SELECT = {
  id: true,
  name: true,
  nameNormalized: true,
  measure: true,
  status: true,
  joints: { select: { jointId: true, joint: { select: { name: true } } } },
} satisfies Prisma.ExerciseSelect;

type ExerciseInfo = Prisma.ExerciseGetPayload<{
  select: typeof EXERCISE_SELECT;
}>;
type CurrentComplex = ProgramFull['complexes'][number];
type CurrentItem = CurrentComplex['exercises'][number];

/** Строка комплекса, какой она станет после импорта. itemId null — новая. */
interface NextItem {
  itemId: number | null;
  exercise: ExerciseInfo;
  sets: number;
  repsMin: number;
  repsMax: number;
  superset: number | null;
  targetWeight: number | null;
}

interface NextComplex {
  complexId: number | null;
  name: string;
  warmupMinutes: number | null;
  items: NextItem[];
}

interface Prepared {
  program: ProgramFull;
  next: NextComplex[];
  report: ProgramImportReportResponseDto;
}

const visibleExercise = (userId: number): Prisma.ExerciseWhereInput => ({
  OR: [{ status: 'CATALOG' }, { status: 'DRAFT', authorId: userId }],
});

const round2 = (value: number): number => Math.round(value * 100) / 100;

/** Путь до первого битого поля: «complexes[0].exercises[2].sets». */
const errorPath = (error: ValidationError, prefix = ''): string => {
  const here = /^\d+$/.test(error.property)
    ? `${prefix}[${error.property}]`
    : `${prefix}${prefix ? '.' : ''}${error.property}`;
  return error.children?.length ? errorPath(error.children[0], here) : here;
};

/** План строки с суперсетом: «3 × 8–12 · 80 кг · суперсет A». */
const lineOf = (
  exercise: Pick<ExerciseInfo, 'measure'>,
  plan: {
    sets: number;
    repsMin: number;
    repsMax: number;
    targetWeight: number | null;
    superset: number | null;
  },
): string =>
  planLine(exercise.measure, plan) +
  (plan.superset === null ? '' : ` · суперсет ${supersetLetter(plan.superset)}`);

/** Состав суперсета строки: по нему видно настоящую перегруппировку, а не смену номера. */
const groupKey = <T extends { superset: number | null }>(
  items: T[],
  index: number,
  idOf: (item: T, index: number) => string,
): string =>
  items[index].superset === null
    ? ''
    : items
        .map((item, i) => ({ item, i }))
        .filter(({ item }) => item.superset === items[index].superset)
        .map(({ item, i }) => idOf(item, i))
        .join(',');

/**
 * Импорт плана из файла экспорта (StatsExportService): проверка показывает разницу с текущей
 * программой, применение пишет её одной транзакцией и оставляет резервную копию.
 * Меняется только состав программы: история тренировок и идущая тренировка не трогаются.
 */
@Injectable()
export class ProgramImportService {
  private readonly logger = new Logger(`📋 ${ProgramImportService.name}`);

  constructor(
    private readonly prisma: PrismaService,
    private readonly programs: ProgramService,
  ) {}

  // ── Проверка и применение ───────────────────────────────────────────────

  public async check(
    userId: number,
    text: string,
  ): Promise<ProgramImportReportResponseDto> {
    const { report } = await this.prepare(userId, text);
    this.logger.log(
      `Импорт плана проверен: userId=${userId}, programId=${report.programId}, изменится=${report.summary.changed}, добавится=${report.summary.added}, уйдёт=${report.summary.removed}, ошибок=${report.errors.length}`,
    );
    return report;
  }

  public async apply(
    userId: number,
    text: string,
  ): Promise<ProgramImportReportResponseDto> {
    const { program, next, report } = await this.prepare(userId, text);
    if (report.errors.length) {
      this.logger.warn(
        `Импорт плана с ошибками отклонён: userId=${userId}, programId=${program.id}, ошибок=${report.errors.length}`,
      );
      throw new BadRequestException(
        'В плане есть ошибки — исправь их и проверь ещё раз.',
      );
    }
    if (!report.hasChanges)
      throw new BadRequestException('План совпадает с программой — менять нечего.');
    const profile = await this.prisma.sportProfile.findUnique({
      where: { userId },
      select: { timeZone: true },
    });
    const [, month, day] = localToday(profile?.timeZone ?? 'Europe/Moscow')
      .toISOString()
      .slice(0, 10)
      .split('-');
    const backup = await this.prisma.$transaction(
      async (tx) => {
        const copy = await this.programs.backup(
          tx,
          program,
          `${program.name.slice(0, NAME_MAX - 18)} · до импорта ${day}.${month}`,
        );
        await this.write(tx, program, next);
        return copy;
      },
      { timeout: 30_000 },
    );
    // Комплекс под указателем очереди могли удалить — указатель встаёт на первый
    await this.programs.nextComplex(userId);
    this.logger.log(
      `Импорт плана применён: userId=${userId}, programId=${program.id}, резервная копия=${backup.id}, изменено=${report.summary.changed}, добавлено=${report.summary.added}, убрано=${report.summary.removed}`,
    );
    return { ...report, applied: true, backupProgramId: backup.id };
  }

  // ── Разбор ──────────────────────────────────────────────────────────────

  /** JSON-блок плана из текста: ответ нейросети приходит с пояснениями и в ```-ограде. */
  private async parse(text: string): Promise<PlanDocDto> {
    const fenced = [...text.matchAll(/```[a-zA-Z]*\s*([\s\S]*?)```/g)].map(
      (match) => match[1],
    );
    const first = text.indexOf('{');
    const last = text.lastIndexOf('}');
    const candidates = [
      ...fenced,
      ...(first >= 0 && last > first ? [text.slice(first, last + 1)] : []),
    ];
    let raw: unknown;
    for (const candidate of candidates) {
      if (!candidate.includes('sportbot.plan')) continue;
      try {
        raw = JSON.parse(candidate);
        break;
      } catch {
        // Не этот блок — пробуем следующий
      }
    }
    if (!raw || typeof raw !== 'object')
      throw new BadRequestException(
        'Не нашёл блок плана. Нужен JSON со схемой sportbot.plan/1 из файла экспорта — целиком, без обрыва.',
      );
    const doc = plainToInstance(PlanDocDto, raw);
    const errors = await validate(doc, { whitelist: true });
    if (errors.length)
      throw new BadRequestException(
        `Блок плана повреждён: ${errors.slice(0, 5).map((e) => errorPath(e)).join(', ')}.`,
      );
    if (doc.schema !== PLAN_SCHEMA)
      throw new BadRequestException(
        `Формат плана «${doc.schema}» не поддерживается — выгрузи данные заново.`,
      );
    return doc;
  }

  private async prepare(userId: number, text: string): Promise<Prepared> {
    const doc = await this.parse(text);
    const program = await this.prisma.program.findFirst({
      where: { id: doc.programId, ownerId: userId, isTemplate: false },
      include: PROGRAM_INCLUDE,
    });
    if (!program)
      throw new NotFoundException(
        'Программа из файла не найдена — выгрузи данные заново.',
      );
    const errors: string[] = [];
    const warnings: string[] = [];
    if (doc.base !== program.contentUpdatedAt.toISOString())
      warnings.push(
        'Программу правили после выгрузки — сравнение идёт с её текущим видом.',
      );
    if (program.sourceProgramId)
      warnings.push(
        'Это копия чужой программы: «Обновить у себя» потом затрёт импорт.',
      );
    if (!doc.complexes.length)
      errors.push('В плане нет ни одной тренировки.');

    const catalog = await this.loadExercises(userId, doc);
    const currentById = new Map(program.complexes.map((c) => [c.id, c]));
    const usedComplexes = new Set<number>();
    const next: NextComplex[] = [];
    for (const [index, row] of doc.complexes.entries()) {
      // Повтор id — строку размножили: первая остаётся собой, остальные новые
      const current =
        row.id && !usedComplexes.has(row.id)
          ? currentById.get(row.id)
          : undefined;
      if (current) usedComplexes.add(current.id);
      next.push(
        await this.nextComplex(
          userId,
          row,
          index,
          current,
          catalog,
          errors,
          warnings,
        ),
      );
    }

    await this.addRiskWarnings(userId, program, next, warnings);
    const complexes = this.diff(program, next);
    const exercises = complexes.flatMap((c) => c.exercises);
    const count = (status: ProgramImportExerciseResponseDto['status']) =>
      exercises.filter((e) => e.status === status).length;
    const orderChanged =
      next
        .filter((c) => c.complexId !== null)
        .map((c) => c.complexId)
        .join() !==
      program.complexes
        .filter((c) => usedComplexes.has(c.id))
        .map((c) => c.id)
        .join();
    if (orderChanged) warnings.push('Порядок тренировок в очереди изменится.');
    return {
      program,
      next,
      report: {
        programId: program.id,
        programName: program.name,
        hasChanges: orderChanged || complexes.some((c) => c.status !== 'same'),
        summary: {
          changed: count('changed') + count('replaced'),
          added: count('added'),
          removed: count('removed'),
          complexesAdded: complexes.filter((c) => c.status === 'added').length,
          complexesRemoved: complexes.filter((c) => c.status === 'removed')
            .length,
        },
        complexes,
        warnings,
        errors,
        applied: false,
        backupProgramId: null,
      },
    };
  }

  /** Упражнения, на которые ссылается план: по id и по названию — на случай замены одним именем. */
  private async loadExercises(userId: number, doc: PlanDocDto) {
    const rows = doc.complexes.flatMap((c) => c.exercises);
    const ids = rows
      .map((r) => r.exerciseId)
      .filter((id): id is number => typeof id === 'number');
    const names = rows
      .map((r) => (r.name ? normalizeName(r.name) : ''))
      .filter(Boolean);
    const found = await this.prisma.exercise.findMany({
      where: {
        AND: [
          visibleExercise(userId),
          { OR: [{ id: { in: ids } }, { nameNormalized: { in: names } }] },
        ],
      },
      select: EXERCISE_SELECT,
      // Справочник последним: при одинаковом названии он перекрывает черновик
      orderBy: { status: 'desc' },
    });
    return {
      byId: new Map(found.map((e) => [e.id, e])),
      byName: new Map(found.map((e) => [e.nameNormalized, e])),
    };
  }

  private async nextComplex(
    userId: number,
    row: PlanComplexDto,
    index: number,
    current: CurrentComplex | undefined,
    catalog: Awaited<ReturnType<ProgramImportService['loadExercises']>>,
    errors: string[],
    warnings: string[],
  ): Promise<NextComplex> {
    const name = row.name.trim().replace(/\s+/g, ' ');
    const label = name || `Тренировка ${index + 1}`;
    if (!name) errors.push(`Тренировка ${index + 1}: название не может быть пустым.`);
    if (name.length > NAME_MAX)
      errors.push(`${label}: название — до ${NAME_MAX} символов.`);
    let warmupMinutes = current?.warmupMinutes ?? null;
    if (row.warmupMinutes !== undefined) {
      if (
        row.warmupMinutes !== null &&
        !(WARMUP_MINUTES as readonly number[]).includes(row.warmupMinutes)
      )
        errors.push(`${label}: разминка — 0, 5, 10, 15 минут или null.`);
      else warmupMinutes = row.warmupMinutes;
    }

    const currentItems = new Map(current?.exercises.map((e) => [e.id, e]));
    const usedItems = new Set<number>();
    const items: NextItem[] = [];
    for (const [position, item] of row.exercises.entries()) {
      const before =
        item.id && !usedItems.has(item.id)
          ? currentItems.get(item.id)
          : undefined;
      if (before) usedItems.add(before.id);
      const where = `${label} → ${item.name?.trim() || before?.exercise.name || `строка ${position + 1}`}`;
      const picked = await this.pickExercise(userId, item, before, catalog);
      if (picked.warning) warnings.push(`${where}: ${picked.warning}`);
      if (!picked.exercise) {
        errors.push(`${where}: ${picked.error}`);
        continue;
      }
      const { exercise } = picked;
      const max = MEASURE_LIMITS[exercise.measure].plan;
      if (
        item.sets < 1 ||
        item.sets > SETS_MAX ||
        item.repsMin < 1 ||
        item.repsMax > max ||
        item.repsMin > item.repsMax
      )
        errors.push(
          isTimed(exercise.measure)
            ? `${where}: подходов — от 1 до ${SETS_MAX}, время — от 1 секунды до 4 часов, минимум не больше максимума.`
            : `${where}: подходов — от 1 до ${SETS_MAX}, повторов — от 1 до ${max}, минимум не больше максимума.`,
        );
      let targetWeight = item.targetWeight ? round2(item.targetWeight) : null;
      if (targetWeight !== null && isTimed(exercise.measure)) {
        warnings.push(`${where}: упражнение на время — целевой вес не ставится.`);
        targetWeight = null;
      }
      if (targetWeight !== null && (targetWeight < 0 || targetWeight > WEIGHT_MAX))
        errors.push(`${where}: вес — от 0 до ${WEIGHT_MAX} кг.`);
      items.push({
        itemId: before?.id ?? null,
        exercise,
        sets: item.sets,
        repsMin: item.repsMin,
        repsMax: item.repsMax,
        superset: item.superset ?? null,
        targetWeight,
      });
    }
    const broken = supersetError(items);
    if (broken) errors.push(`${label}: ${broken}.`);
    // Номера суперсетов — 1..n сверху вниз, как их хранит редактор
    const numbered = normalizeSupersets(
      items.map((item, id) => ({ id, superset: item.superset })),
    );
    return {
      complexId: current?.id ?? null,
      name,
      warmupMinutes,
      items: items.map((item, id) => ({
        ...item,
        superset: numbered[id].superset,
      })),
    };
  }

  /**
   * Упражнение строки. id и название могут разойтись: нейросеть часто меняет название,
   * оставляя прежний exerciseId, — это замена; разошлись у новой строки — ошибка, гадать нельзя.
   */
  private async pickExercise(
    userId: number,
    row: PlanExerciseDto,
    before: CurrentItem | undefined,
    catalog: Awaited<ReturnType<ProgramImportService['loadExercises']>>,
  ): Promise<{ exercise?: ExerciseInfo; error?: string; warning?: string }> {
    const normalized = row.name ? normalizeName(row.name) : '';
    const named = normalized ? catalog.byName.get(normalized) : undefined;
    const byId =
      typeof row.exerciseId === 'number'
        ? catalog.byId.get(row.exerciseId)
        : undefined;
    if (typeof row.exerciseId !== 'number') {
      if (named) return { exercise: named };
      return {
        error: row.name
          ? `упражнения нет в справочнике${await this.similar(userId, normalized)}`
          : 'не указано упражнение (exerciseId).',
      };
    }
    if (!byId) {
      if (named)
        return {
          exercise: named,
          warning: `exerciseId ${row.exerciseId} не найден — взято по названию.`,
        };
      return { error: `упражнение с exerciseId ${row.exerciseId} не найдено.` };
    }
    if (!normalized || normalized === byId.nameNormalized)
      return { exercise: byId };
    if (!named)
      return {
        exercise: byId,
        warning: `названия «${row.name}» нет в справочнике — оставлено «${byId.name}».`,
      };
    if (named.id === byId.id) return { exercise: byId };
    if (before?.exerciseId === byId.id)
      return {
        exercise: named,
        warning: `название сменилось, а exerciseId прежний — считаю заменой на «${named.name}».`,
      };
    return {
      error: `exerciseId ${byId.id} — это «${byId.name}», а в name — «${named.name}»: поправь одно из двух.`,
    };
  }

  /** Подсказка к ненайденному названию: похожие записи справочника. */
  private async similar(userId: number, normalized: string): Promise<string> {
    const words = normalized.split(' ').filter((word) => word.length > 3);
    if (!words.length) return '.';
    const found = await this.prisma.exercise.findMany({
      where: {
        AND: [
          visibleExercise(userId),
          { OR: words.map((word) => ({ nameNormalized: { contains: word } })) },
        ],
      },
      orderBy: { name: 'asc' },
      take: 3,
      select: { id: true, name: true },
    });
    return found.length
      ? `. Похожие: ${found.map((e) => `«${e.name}» (${e.id})`).join(', ')}.`
      : '.';
  }

  // ── Разница ─────────────────────────────────────────────────────────────

  private diff(
    program: ProgramFull,
    next: NextComplex[],
  ): ProgramImportComplexResponseDto[] {
    const currentById = new Map(program.complexes.map((c) => [c.id, c]));
    const kept = new Set(next.map((c) => c.complexId));
    return [
      ...next.map((complex) =>
        this.diffComplex(
          complex.complexId === null
            ? undefined
            : currentById.get(complex.complexId),
          complex,
        ),
      ),
      ...program.complexes
        .filter((c) => !kept.has(c.id))
        .map(
          (c): ProgramImportComplexResponseDto => ({
            status: 'removed',
            name: c.name,
            changes: [],
            exercises: c.exercises.map((item, index) => ({
              status: 'removed',
              name: item.exercise.name,
              before: this.currentLine(c.exercises, index),
              after: null,
            })),
          }),
        ),
    ];
  }

  private diffComplex(
    current: CurrentComplex | undefined,
    next: NextComplex,
  ): ProgramImportComplexResponseDto {
    const before = current?.exercises ?? [];
    const beforeIndex = new Map(before.map((item, index) => [item.id, index]));
    const changes: string[] = [];
    if (current && current.name !== next.name)
      changes.push(`Название: «${current.name}» → «${next.name}»`);
    if (current && current.warmupMinutes !== next.warmupMinutes) {
      const text = (minutes: number | null) =>
        minutes === null ? 'как в профиле' : minutes ? `${minutes} мин` : 'без разминки';
      changes.push(
        `Разминка: ${text(current.warmupMinutes)} → ${text(next.warmupMinutes)}`,
      );
    }
    const keptOrder = next.items
      .filter((item) => item.itemId !== null)
      .map((item) => item.itemId);
    const keptIds = new Set(keptOrder);
    if (
      keptOrder.join() !==
      before
        .filter((item) => keptIds.has(item.id))
        .map((item) => item.id)
        .join()
    )
      changes.push('Порядок упражнений изменится');

    const exercises: ProgramImportExerciseResponseDto[] = next.items.map(
      (item, index) => {
        const after = lineOf(item.exercise, item);
        const oldIndex =
          item.itemId === null ? undefined : beforeIndex.get(item.itemId);
        if (oldIndex === undefined)
          return {
            status: 'added',
            name: item.exercise.name,
            before: null,
            after,
          };
        const old = before[oldIndex];
        const oldLine = this.currentLine(before, oldIndex);
        if (old.exerciseId !== item.exercise.id)
          return {
            status: 'replaced',
            name: item.exercise.name,
            before: `${old.exercise.name} · ${oldLine}`,
            after,
          };
        const same =
          old.sets === item.sets &&
          old.repsMin === item.repsMin &&
          old.repsMax === item.repsMax &&
          weightNumber(old.targetWeight) === item.targetWeight &&
          groupKey(before, oldIndex, (e) => `${e.id}`) ===
            groupKey(next.items, index, (e, i) => `${e.itemId ?? `n${i}`}`);
        return {
          status: same ? 'same' : 'changed',
          name: item.exercise.name,
          before: oldLine,
          after,
        };
      },
    );
    for (const [index, item] of before.entries())
      if (!keptIds.has(item.id))
        exercises.push({
          status: 'removed',
          name: item.exercise.name,
          before: this.currentLine(before, index),
          after: null,
        });
    return {
      status: !current
        ? 'added'
        : changes.length || exercises.some((e) => e.status !== 'same')
          ? 'changed'
          : 'same',
      name: next.name,
      changes,
      exercises,
    };
  }

  private currentLine(items: CurrentItem[], index: number): string {
    const item = items[index];
    return lineOf(item.exercise, {
      sets: item.sets,
      repsMin: item.repsMin,
      repsMax: item.repsMax,
      superset: item.superset,
      targetWeight: weightNumber(item.targetWeight),
    });
  }

  /** Предупреждения про нагрузку: скачок цели к прошлому результату и зоны с ограничением. */
  private async addRiskWarnings(
    userId: number,
    program: ProgramFull,
    next: NextComplex[],
    warnings: string[],
  ): Promise<void> {
    const currentItems = new Map(
      program.complexes.flatMap((c) => c.exercises).map((e) => [e.id, e]),
    );
    const rows = next.flatMap((complex) =>
      complex.items.map((item) => ({
        item,
        where: `${complex.name} → ${item.exercise.name}`,
        old: item.itemId === null ? undefined : currentItems.get(item.itemId),
      })),
    );
    const retargeted = rows.filter(
      ({ item, old }) =>
        item.targetWeight !== null &&
        (old?.exerciseId !== item.exercise.id ||
          weightNumber(old.targetWeight) !== item.targetWeight),
    );
    const fresh = rows.filter(
      ({ item, old }) => old?.exerciseId !== item.exercise.id,
    );
    if (!retargeted.length && !fresh.length) return;
    const profile = await this.prisma.sportProfile.findUnique({
      where: { userId },
      select: { timeZone: true },
    });
    const today = localToday(profile?.timeZone ?? 'Europe/Moscow');
    const [last, limitations] = await Promise.all([
      retargeted.length
        ? this.prisma.workoutExercise.findMany({
            where: {
              exerciseId: {
                in: [...new Set(retargeted.map((r) => r.item.exercise.id))],
              },
              sets: { some: {} },
              workout: { userId, status: { in: [...DONE_STATUSES] } },
            },
            orderBy: [{ workout: { date: 'desc' } }, { id: 'desc' }],
            distinct: ['exerciseId'],
            select: { exerciseId: true, sets: { select: { weight: true } } },
          })
        : [],
      this.prisma.limitation.findMany({
        where: {
          userId,
          cancelledAt: null,
          startDate: { lte: today },
          OR: [{ endDate: null }, { endDate: { gte: today } }],
        },
        select: { jointId: true },
      }),
    ]);
    const lastMax = new Map<number, number>();
    for (const row of last)
      lastMax.set(
        row.exerciseId,
        Math.max(...row.sets.map((set) => Number(set.weight))),
      );
    for (const { item, where } of retargeted) {
      const previous = lastMax.get(item.exercise.id);
      if (previous && item.targetWeight! > previous * JUMP_RATIO)
        warnings.push(
          `${where}: цель ${item.targetWeight} кг — на ${Math.round((item.targetWeight! / previous - 1) * 100)}% больше прошлого результата (${previous} кг).`,
        );
    }
    const limited = new Set(limitations.map((l) => l.jointId));
    for (const { item, where } of fresh) {
      const zones = item.exercise.joints
        .filter((j) => limited.has(j.jointId))
        .map((j) => j.joint.name.toLowerCase());
      if (zones.length)
        warnings.push(
          `${where}: нагружает зону с ограничением — ${zones.join(', ')}.`,
        );
    }
  }

  // ── Запись ──────────────────────────────────────────────────────────────

  /** Состав программы приводится к next. Удаления уходят телефону надгробиями триггера синка. */
  private async write(
    tx: Prisma.TransactionClient,
    program: ProgramFull,
    next: NextComplex[],
  ): Promise<void> {
    const at = new Date();
    const kept = new Set(next.map((c) => c.complexId));
    const removed = program.complexes
      .filter((c) => !kept.has(c.id))
      .map((c) => c.id);
    if (removed.length)
      await tx.complex.deleteMany({ where: { id: { in: removed } } });
    const currentById = new Map(program.complexes.map((c) => [c.id, c]));
    for (const [index, complex] of next.entries()) {
      const position = index + 1;
      const current =
        complex.complexId === null
          ? undefined
          : currentById.get(complex.complexId);
      if (!current) {
        const created = await tx.complex.create({
          data: {
            programId: program.id,
            name: complex.name,
            position,
            warmupMinutes: complex.warmupMinutes,
          },
          select: { id: true },
        });
        await this.writeItems(tx, created.id, [], complex.items, at);
        continue;
      }
      const stamps = [
        ...(current.name !== complex.name ? ['name'] : []),
        ...(current.warmupMinutes !== complex.warmupMinutes
          ? ['warmupMinutes']
          : []),
      ];
      if (stamps.length || current.position !== position)
        await tx.complex.update({
          where: { id: current.id },
          data: {
            name: complex.name,
            warmupMinutes: complex.warmupMinutes,
            position,
          },
        });
      await stampFields(tx, 'complex', current.id, stamps, at);
      await this.writeItems(tx, current.id, current.exercises, complex.items, at);
    }
    await tx.program.update({
      where: { id: program.id },
      data: { contentUpdatedAt: at },
    });
  }

  private async writeItems(
    tx: Prisma.TransactionClient,
    complexId: number,
    current: CurrentItem[],
    next: NextItem[],
    at: Date,
  ): Promise<void> {
    const kept = new Set(next.map((item) => item.itemId));
    const removed = current.filter((e) => !kept.has(e.id)).map((e) => e.id);
    if (removed.length)
      await tx.complexExercise.deleteMany({ where: { id: { in: removed } } });
    const currentById = new Map(current.map((e) => [e.id, e]));
    for (const [index, item] of next.entries()) {
      const data = {
        exerciseId: item.exercise.id,
        position: index + 1,
        sets: item.sets,
        repsMin: item.repsMin,
        repsMax: item.repsMax,
        superset: item.superset,
        targetWeight: item.targetWeight,
      };
      const old =
        item.itemId === null ? undefined : currentById.get(item.itemId);
      if (!old) {
        await tx.complexExercise.create({ data: { complexId, ...data } });
        continue;
      }
      const planChanged =
        old.exerciseId !== data.exerciseId ||
        old.sets !== data.sets ||
        old.repsMin !== data.repsMin ||
        old.repsMax !== data.repsMax ||
        weightNumber(old.targetWeight) !== data.targetWeight;
      if (
        !planChanged &&
        old.position === data.position &&
        old.superset === data.superset
      )
        continue;
      await tx.complexExercise.update({ where: { id: old.id }, data });
      // Отметка плана: офлайн-правка с телефона, сделанная до импорта, его не затрёт
      if (planChanged) await stampFields(tx, 'complexItem', old.id, ['plan'], at);
    }
  }
}
