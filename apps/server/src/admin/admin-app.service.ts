import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';

import {
  addDays,
  APP_SCREEN,
  appBtn,
  BotSender,
  isAdmin,
  msg,
  weekStart,
} from '@/bot';
import {
  CatalogService,
  EXERCISE_INCLUDE,
  STRETCH_INCLUDE,
} from '@/catalog/catalog.service';
import {
  exerciseForm,
  proposalChanges,
  readProposal,
  stretchForm,
} from '@/catalog/catalog-proposal';
import { paginatePrisma } from '@/common/prisma';
import { PaginationQueryDto } from '@/common/type/pagination-query.dto';
import { Prisma, User } from '@/generated/prisma/client';
import { UploadService } from '@/upload/upload.service';
import {
  Decision,
  ModerationService,
  REQUEST_INCLUDE,
  RequestFull,
} from '@/moderation/moderation.service';

import { AdminService } from './admin.service';
import { ComplaintService } from './complaint.service';
import { AdminComplaintResponseDto } from './dto/admin-complaint.response.dto';
import { AdminComplaintsQueryDto } from './dto/admin-complaints-query.dto';
import { AdminRequestResponseDto } from './dto/admin-request.response.dto';
import { AdminUserResponseDto } from './dto/admin-user.response.dto';
import { AdminUserDetailResponseDto } from './dto/admin-user-detail.response.dto';
import { AdminUsersQueryDto } from './dto/admin-users-query.dto';
import { ApproveRequestDto } from './dto/approve-request.dto';
import { ImportReportResponseDto } from './dto/import-report.response.dto';
import { ImportService } from './import.service';

const COMPLAINT_INCLUDE = {
  exercise: { include: EXERCISE_INCLUDE },
  stretch: { include: STRETCH_INCLUDE },
  user: { select: { sportProfile: { select: { displayName: true } } } },
} satisfies Prisma.ComplaintInclude;

type ComplaintRow = Prisma.ComplaintGetPayload<{
  include: typeof COMPLAINT_INCLUDE;
}>;

const USER_INCLUDE = {
  sportProfile: { select: { displayName: true, onboardedAt: true } },
} satisfies Prisma.UserInclude;

type UserRow = Prisma.UserGetPayload<{ include: typeof USER_INCLUDE }>;

const USER_DETAIL_INCLUDE = {
  sportProfile: {
    include: { activeProgram: { select: { name: true } } },
  },
  pauses: { where: { endedAt: null }, select: { id: true }, take: 1 },
  workouts: {
    orderBy: { startedAt: 'desc' },
    take: 20,
    include: {
      exercises: { select: { _count: { select: { sets: true } } } },
    },
  },
  _count: {
    select: {
      workouts: { where: { status: { in: ['FINISHED', 'AUTO_CLOSED'] } } },
      programs: { where: { isTemplate: false } },
      friendshipsA: true,
      friendshipsB: true,
      moderationRequests: true,
      complaints: true,
    },
  },
} satisfies Prisma.UserInclude;

type Activity = { lastAt: Date; workouts30: number };

const username = (data: unknown): string | null => {
  const value = (data as { username?: unknown } | null)?.username;
  return typeof value === 'string' ? value : null;
};

/** MAX личный профиль по нику не открывает, поэтому ссылка только на Telegram. */
const telegramUrl = (data: unknown): string | null => {
  const nick = username(data);
  return nick ? `https://t.me/${nick}` : null;
};

/** Админ спортбота в Mini App (frontend-tz, 14): модерация, жалобы, пользователи, импорт. */
@Injectable()
export class AdminAppService {
  private readonly logger = new Logger(`🛠 ${AdminAppService.name}`);

  constructor(
    private readonly prisma: PrismaService,
    private readonly admin: AdminService,
    private readonly moderation: ModerationService,
    private readonly catalog: CatalogService,
    private readonly imports: ImportService,
    private readonly sender: BotSender,
    private readonly complaintService: ComplaintService,
    private readonly uploads: UploadService,
  ) {}

  public counters() {
    return this.admin.counters();
  }

  public stats() {
    return this.admin.stats();
  }

  // ── Модерация ───────────────────────────────────────────────────────────

  /** Очередь заявок: автор, запись, похожие записи справочника. */
  public async requests(query: PaginationQueryDto) {
    const page = await paginatePrisma(this.prisma.moderationRequest, {
      page: query.page,
      limit: query.limit,
      where: { outcome: 'PENDING' },
      orderBy: { id: 'asc' },
      include: REQUEST_INCLUDE,
    });
    return {
      items: await Promise.all(
        (page.items as unknown as RequestFull[]).map((r) =>
          this.requestView(r),
        ),
      ),
      meta: page.meta,
    };
  }

  public async request(requestId: number): Promise<AdminRequestResponseDto> {
    return this.requestView(await this.moderation.find(requestId));
  }

  /** Одобрить; с правками — название, техника, картинка, инвентарь, суставы. Автору — сообщение в бот. */
  public async approve(requestId: number, dto: ApproveRequestDto) {
    const { reason, ...edits } = dto;
    const edited = Object.values(edits).some((v) => v !== undefined);
    const decision = await this.moderation.approve(
      requestId,
      edited ? edits : undefined,
      reason,
    );
    await this.notifyAuthor(decision);
    return this.request(requestId);
  }

  public async duplicate(requestId: number, targetId: number, reason?: string) {
    const decision = await this.moderation.duplicate(
      requestId,
      targetId,
      reason,
    );
    await this.notifyAuthor(decision);
    return this.request(requestId);
  }

  public async reject(requestId: number, reason: string) {
    const decision = await this.moderation.reject(requestId, reason);
    await this.notifyAuthor(decision);
    return this.request(requestId);
  }

  // ── Жалобы ──────────────────────────────────────────────────────────────

  public async complaints(query: AdminComplaintsQueryDto) {
    const page = await paginatePrisma(this.prisma.complaint, {
      page: query.page,
      limit: query.limit,
      where: { status: query.filter_status ?? 'OPEN' },
      orderBy: { id: 'desc' },
      include: COMPLAINT_INCLUDE,
    });
    const names = await this.catalog.refNames();
    return {
      items: (page.items as unknown as ComplaintRow[]).map((c) =>
        this.complaintView(c, names),
      ),
      meta: page.meta,
    };
  }

  public async closeComplaint(
    complaintId: number,
    status: 'RESOLVED' | 'REJECTED',
    reason?: string,
  ): Promise<void> {
    if (!(await this.complaintService.close(complaintId, status, reason)))
      throw new BadRequestException('Жалоба уже обработана.');
  }

  public async applyComplaint(complaintId: number): Promise<void> {
    if (!(await this.complaintService.apply(complaintId)))
      throw new BadRequestException('Жалоба уже обработана.');
  }

  // ── Пользователи ────────────────────────────────────────────────────────

  /**
   * Список с поиском по имени, нику или id. Порядок зависит от агрегата по тренировкам,
   * поэтому сортируем все id в памяти и только страницу читаем целиком.
   */
  public async users(query: AdminUsersQueryDto) {
    const text = query.search?.trim();
    const id = text && /^\d+$/.test(text) ? Number(text) : undefined;
    const where: Prisma.UserWhereInput = {
      sportProfile: { isNot: null },
      ...(text && {
        OR: [
          ...(id ? [{ id }, { telegramId: text }, { maxId: text }] : []),
          {
            sportProfile: {
              displayName: { contains: text, mode: 'insensitive' },
            },
          },
          { name: { contains: text, mode: 'insensitive' } },
        ],
      }),
    };
    const sort = query.filter_sort ?? 'active';
    const [found, activity] = await Promise.all([
      this.prisma.user.findMany({ where, select: { id: true } }),
      this.trainedActivity(),
    ]);
    const workouts30 = (userId: number) =>
      activity.get(userId)?.workouts30 ?? 0;
    const lastAt = (userId: number) =>
      activity.get(userId)?.lastAt.getTime() ?? 0;
    const ids = found
      .map((u) => u.id)
      .filter((userId) => sort !== 'active' || workouts30(userId) > 0)
      .sort((a, b) => {
        if (sort === 'new') return b - a;
        const byCount = sort === 'active' ? workouts30(b) - workouts30(a) : 0;
        return byCount || lastAt(b) - lastAt(a) || b - a;
      });

    const page = query.page ?? 1;
    const limit = query.limit ?? 25;
    const pageIds = ids.slice((page - 1) * limit, page * limit);
    const rows: UserRow[] = await this.prisma.user.findMany({
      where: { id: { in: pageIds } },
      include: USER_INCLUDE,
    });
    const users = pageIds.flatMap((userId) =>
      rows.filter((u) => u.id === userId),
    );
    const isBlocked = await this.blockedOf(users);
    const totalPages = Math.ceil(ids.length / limit);
    return {
      items: users.map((u) =>
        this.userView(u, isBlocked(u), activity.get(u.id)),
      ),
      meta: {
        total: ids.length,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  /** Карточка: профиль, счётчики, активность по неделям и последние тренировки. */
  public async user(userId: number): Promise<AdminUserDetailResponseDto> {
    const since30 = addDays(new Date(new Date().setUTCHours(0, 0, 0, 0)), -29);
    const monday = weekStart(new Date(new Date().setUTCHours(0, 0, 0, 0)));
    const from12 = addDays(monday, -7 * 11);
    const [user, planDays, weeks, activity] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: userId },
        include: USER_DETAIL_INCLUDE,
      }),
      this.prisma.planDay.groupBy({
        by: ['status'],
        where: { userId, date: { gte: since30 } },
        _count: true,
      }),
      this.prisma.$queryRaw<{ week: Date; workouts: number }[]>`
        SELECT date_trunc('week', "date")::date AS "week", count(*)::int AS "workouts"
        FROM "Workout"
        WHERE "userId" = ${userId} AND "status" <> 'IN_PROGRESS' AND "date" >= ${from12}::date
        GROUP BY 1`,
      this.trainedActivity(userId),
    ]);
    if (!user?.sportProfile)
      throw new NotFoundException('Пользователь не найден.');
    this.logger.debug(`Карточка пользователя: userId=${userId}`);

    const profile = user.sportProfile;
    const days = (status: 'DONE' | 'MISSED') =>
      planDays.find((d) => d.status === status)?._count ?? 0;
    const isBlocked = await this.blockedOf([user]);
    const recent = user.workouts;
    return {
      ...this.userView(user, isBlocked(user), activity.get(userId)),
      onboardedAt: profile.onboardedAt,
      timeZone: profile.timeZone,
      gender: profile.gender,
      trainingDays: profile.trainingDays,
      questionsEnabled: profile.questionsEnabled,
      activeProgram: profile.activeProgram?.name ?? null,
      currentStreak: profile.currentStreak,
      bestStreak: profile.bestStreak,
      missedInRow: profile.missedInRow,
      paused: user.pauses.length > 0,
      workoutsTotal: user._count.workouts,
      programs: user._count.programs,
      friends: user._count.friendshipsA + user._count.friendshipsB,
      requests: user._count.moderationRequests,
      complaints: user._count.complaints,
      daysDone: days('DONE'),
      daysMissed: days('MISSED'),
      // Пустые недели тоже в ряду: без них график сжимает перерывы
      weeks: Array.from({ length: 12 }, (_, i) => {
        const week = addDays(from12, i * 7)
          .toISOString()
          .slice(0, 10);
        return {
          week,
          workouts:
            weeks.find((w) => w.week.toISOString().slice(0, 10) === week)
              ?.workouts ?? 0,
        };
      }),
      recentWorkouts: recent.map((w) => ({
        id: w.id,
        complexName: w.complexName,
        date: w.date.toISOString().slice(0, 10),
        status: w.status,
        mode: w.mode,
        unplanned: w.unplanned,
        startedAt: w.startedAt,
        finishedAt: w.finishedAt,
        sets: w.exercises.reduce((sum, e) => sum + e._count.sets, 0),
      })),
    };
  }

  /** Блокировка по всем мессенджерам пользователя (business-tz, 30.3). Себя заблокировать нельзя. */
  public async block(adminId: number, userId: number): Promise<void> {
    if (adminId === userId)
      throw new BadRequestException('Себя заблокировать нельзя.');
    await this.admin.block(userId);
  }

  public unblock(userId: number): Promise<void> {
    return this.admin.unblock(userId);
  }

  // ── Импорт ──────────────────────────────────────────────────────────────

  /** Проверка файла без записи: сколько создастся, обновится и ошибки по строкам. */
  public async importCheck(raw: string): Promise<ImportReportResponseDto> {
    const { report } = await this.imports.check(raw);
    this.logger.log(
      `Импорт проверен: создать=${report.create}, обновить=${report.update}, ошибок=${report.errors.length}`,
    );
    return report;
  }

  public async importApply(raw: string): Promise<ImportReportResponseDto> {
    return this.imports.apply(raw);
  }

  // ── Внутреннее ──────────────────────────────────────────────────────────

  private userView(
    u: UserRow,
    blocked: boolean,
    activity?: Activity,
  ): AdminUserResponseDto {
    return {
      id: u.id,
      displayName: u.sportProfile?.displayName ?? u.name ?? 'Без имени',
      telegramId: u.telegramId,
      maxId: u.maxId,
      username: username(u.telegramData) ?? username(u.maxData),
      telegramUrl: telegramUrl(u.telegramData),
      blocked,
      onboarded: !!u.sportProfile?.onboardedAt,
      isAdmin: isAdmin(u),
      createdAt: u.createdAt,
      lastActiveAt: activity?.lastAt ?? null,
      workouts30: activity?.workouts30 ?? 0,
    };
  }

  /** Реальная активность: только тренировки, где записан хотя бы один подход. */
  private async trainedActivity(
    userId?: number,
  ): Promise<Map<number, Activity>> {
    const since30 = addDays(new Date(new Date().setUTCHours(0, 0, 0, 0)), -29);
    const rows = await this.prisma.$queryRaw<({ userId: number } & Activity)[]>`
      SELECT
        w."userId",
        max(w."startedAt") AS "lastAt",
        count(*) FILTER (WHERE w."date" >= ${since30}::date)::int AS "workouts30"
      FROM "Workout" w
      WHERE ${userId ? Prisma.sql`w."userId" = ${userId}` : Prisma.sql`TRUE`}
        AND EXISTS (
          SELECT 1 FROM "WorkoutExercise" e
          JOIN "WorkoutSet" s ON s."workoutExerciseId" = e."id"
          WHERE e."workoutId" = w."id"
        )
      GROUP BY w."userId"`;
    return new Map(rows.map((r) => [r.userId, r]));
  }

  /** Блокировка хранится по аккаунтам мессенджеров — одним запросом на всю страницу. */
  private async blockedOf(users: User[]): Promise<(user: User) => boolean> {
    const blocked = await this.prisma.blockedAccount.findMany({
      where: {
        OR: [
          {
            channel: 'TELEGRAM',
            externalId: {
              in: users.flatMap((u) => (u.telegramId ? [u.telegramId] : [])),
            },
          },
          {
            channel: 'MAX',
            externalId: {
              in: users.flatMap((u) => (u.maxId ? [u.maxId] : [])),
            },
          },
        ],
      },
    });
    return (u) =>
      blocked.some(
        (b) =>
          (b.channel === 'TELEGRAM' && b.externalId === u.telegramId) ||
          (b.channel === 'MAX' && b.externalId === u.maxId),
      );
  }

  private async notifyAuthor(decision: Decision): Promise<void> {
    if (decision.authorId)
      await this.sender.sendToUserId(
        decision.authorId,
        msg(decision.text, [[appBtn(APP_SCREEN.mine)]]),
      );
  }

  private async requestView(
    request: RequestFull,
  ): Promise<AdminRequestResponseDto> {
    const entry = request.exercise ?? request.stretch;
    const kind =
      request.exerciseId || request.duplicateOfExerciseId
        ? 'exercise'
        : 'stretch';
    const similar = entry
      ? (await this.catalog.similar(kind, entry.name)).filter(
          (s) => s.id !== entry.id,
        )
      : [];
    return {
      id: request.id,
      kind,
      author: request.author?.sportProfile?.displayName ?? null,
      outcome: request.outcome,
      createdAt: request.createdAt,
      entry: request.exercise
        ? {
            id: request.exercise.id,
            name: request.exercise.name,
            text: request.exercise.technique,
            steps: request.exercise.steps,
            mistakes: request.exercise.mistakes,
            videoUrl: request.exercise.videoUrl,
            primaryMuscles: request.exercise.muscles
              .filter((m) => m.role === 'PRIMARY')
              .map((m) => m.muscle.name),
            secondaryMuscles: request.exercise.muscles
              .filter((m) => m.role === 'SECONDARY')
              .map((m) => m.muscle.name),
            holdSeconds: null,
            perSide: null,
          }
        : request.stretch
          ? {
              id: request.stretch.id,
              name: request.stretch.name,
              text: request.stretch.howTo,
              steps: request.stretch.steps,
              mistakes: request.stretch.mistakes,
              videoUrl: null,
              primaryMuscles: request.stretch.muscles.map((m) => m.muscle.name),
              secondaryMuscles: [],
              holdSeconds: request.stretch.holdSeconds,
              perSide: request.stretch.perSide,
            }
          : null,
      similar,
    };
  }

  private complaintView(
    complaint: ComplaintRow,
    names: Awaited<ReturnType<CatalogService['refNames']>>,
  ): AdminComplaintResponseDto {
    const entry = complaint.exercise ?? complaint.stretch;
    const proposal = readProposal(complaint.proposal);
    const changes = !proposal
      ? []
      : complaint.exercise
        ? proposalChanges(
            'exercise',
            exerciseForm(complaint.exercise),
            proposal,
            names,
          )
        : complaint.stretch
          ? proposalChanges(
              'stretch',
              stretchForm(complaint.stretch),
              proposal,
              names,
            )
          : [];
    return {
      id: complaint.id,
      text: complaint.text,
      // Админке картинку показываем, поэтому вместо путей — адреса файлов
      changes: changes.map((c) =>
        c.field === 'imagePath'
          ? {
              ...c,
              before: this.uploads.toPublicUrl(c.before),
              after: this.uploads.toPublicUrl(c.after),
            }
          : c,
      ),
      status: complaint.status,
      kind: complaint.exercise ? 'exercise' : 'stretch',
      entryId: entry?.id ?? null,
      entryName: entry?.name ?? 'Удалённая запись',
      author: complaint.user?.sportProfile?.displayName ?? null,
      createdAt: complaint.createdAt,
    };
  }
}
