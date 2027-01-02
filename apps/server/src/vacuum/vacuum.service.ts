import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';

import { paginatePrisma } from '@/common/prisma';
import { Prisma, VacuumSession } from '@/generated/prisma/client';

import { CreateVacuumSessionDto } from './dto/create-vacuum-session.dto';
import { UpdateVacuumSessionDto } from './dto/update-vacuum-session.dto';
import { VacuumSessionListQueryDto } from './dto/vacuum-session-list-query.dto';
import { VacuumSessionResponseDto } from './dto/vacuum-session.response.dto';
import { vacuumPoseByLevel } from './vacuum.constants';

const NOT_FOUND = 'Занятие не найдено.';

const isPrismaCode = (error: unknown, code: string): boolean =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;

@Injectable()
export class VacuumService {
  private readonly logger = new Logger(`🫁 ${VacuumService.name}`);

  constructor(private readonly prisma: PrismaService) {}

  // ── Чтение ──────────────────────────────────────────────────────────────

  public async list(userId: number, query: VacuumSessionListQueryDto) {
    const { items, meta } = await paginatePrisma(this.prisma.vacuumSession, {
      page: query.page,
      limit: query.limit,
      where: { userId },
      orderBy: { startedAt: 'desc' },
    });
    this.logger.debug(
      `Список занятий: userId=${userId}, страница=${meta.page}, всего=${meta.total}`,
    );
    return { items: items.map((session) => this.toResponse(session)), meta };
  }

  public async one(
    userId: number,
    id: number,
  ): Promise<VacuumSessionResponseDto> {
    const session = await this.prisma.vacuumSession.findFirst({
      where: { id, userId },
    });
    if (!session) throw new NotFoundException(NOT_FOUND);
    this.logger.debug(`Занятие прочитано: id=${id}, userId=${userId}`);
    return this.toResponse(session);
  }

  // ── Правка ──────────────────────────────────────────────────────────────

  /**
   * Клиент шлёт занятие после каждого подхода с полным списком: первый вызов создаёт запись,
   * следующие дописывают подходы. Так прерванное занятие остаётся в истории.
   */
  public async create(
    userId: number,
    dto: CreateVacuumSessionDto,
  ): Promise<VacuumSessionResponseDto> {
    try {
      const session = await this.prisma.vacuumSession.create({
        data: {
          userId,
          clientId: dto.clientId,
          date: new Date(dto.date),
          startedAt: new Date(dto.startedAt),
          level: dto.level,
          pose: dto.pose ?? vacuumPoseByLevel(dto.level),
          targetHolds: dto.targetHolds,
          targetSeconds: dto.targetSeconds,
          holds: dto.holds,
        },
      });
      this.logger.log(
        `Занятие записано: id=${session.id}, userId=${userId}, уровень=${session.level}, поза=${session.pose}, подходов=${session.holds.length}`,
      );
      return this.toResponse(session);
    } catch (error) {
      if (!isPrismaCode(error, 'P2002')) throw error;
      return this.extend(userId, dto);
    }
  }

  public async update(
    userId: number,
    id: number,
    dto: UpdateVacuumSessionDto,
  ): Promise<VacuumSessionResponseDto> {
    try {
      const session = await this.prisma.vacuumSession.update({
        where: { id, userId },
        data: {
          ...dto,
          date: dto.date ? new Date(dto.date) : undefined,
          startedAt: dto.startedAt ? new Date(dto.startedAt) : undefined,
        },
      });
      this.logger.log(`Занятие изменено: id=${id}, userId=${userId}`);
      return this.toResponse(session);
    } catch (error) {
      if (isPrismaCode(error, 'P2025')) throw new NotFoundException(NOT_FOUND);
      throw error;
    }
  }

  public async remove(userId: number, id: number): Promise<void> {
    try {
      await this.prisma.vacuumSession.delete({ where: { id, userId } });
      this.logger.log(`Занятие удалено: id=${id}, userId=${userId}`);
    } catch (error) {
      if (isPrismaCode(error, 'P2025')) throw new NotFoundException(NOT_FOUND);
      throw error;
    }
  }

  // ── Внутреннее ──────────────────────────────────────────────────────────

  /** Повтор того же занятия: подходы обновляются только у владельца и только не короче прежних. */
  private async extend(
    userId: number,
    { clientId, holds }: CreateVacuumSessionDto,
  ): Promise<VacuumSessionResponseDto> {
    // Длину списка Prisma в where сравнить не умеет, а проверка отдельным запросом пропустила бы
    // параллельный повтор. updatedAt ставим сами: сырой запрос @updatedAt не трогает
    const count = await this.prisma.$executeRaw`
      UPDATE "VacuumSession" SET "holds" = ${holds}, "updatedAt" = now() AT TIME ZONE 'UTC'
      WHERE "clientId" = ${clientId}::uuid AND "userId" = ${userId}
        AND cardinality("holds") <= ${holds.length}`;
    const session = await this.prisma.vacuumSession.findFirst({
      where: { clientId, userId },
    });
    if (!session) {
      this.logger.warn(`Чужой идентификатор занятия: userId=${userId}`);
      throw new ConflictException('Занятие с таким идентификатором уже есть.');
    }
    this.logger.log(
      `Повторная отправка занятия: id=${session.id}, userId=${userId}, подходов=${session.holds.length}${count ? '' : ', пришедший список короче — не применён'}`,
    );
    return this.toResponse(session);
  }

  private toResponse(session: VacuumSession): VacuumSessionResponseDto {
    return {
      id: session.id,
      clientId: session.clientId,
      date: session.date.toISOString().slice(0, 10),
      startedAt: session.startedAt.toISOString(),
      level: session.level,
      pose: session.pose,
      targetHolds: session.targetHolds,
      targetSeconds: session.targetSeconds,
      holds: session.holds,
    };
  }
}
