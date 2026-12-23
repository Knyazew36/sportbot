import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';

import { Prisma } from '@/generated/prisma/client';

import { UserBlockResponseDto } from './dto/user-block.response.dto';

const INCLUDE = {
  blocked: { select: { sportProfile: { select: { displayName: true } } } },
} satisfies Prisma.UserBlockInclude;

type Row = Prisma.UserBlockGetPayload<{ include: typeof INCLUDE }>;

@Injectable()
export class UserBlockService {
  private readonly logger = new Logger(`🚫 ${UserBlockService.name}`);

  constructor(private readonly prisma: PrismaService) {}

  // ── Пользователь ────────────────────────────────────────────────────────

  /** Блокировка разрывает дружбу: друг видит статистику и программы. */
  public async create(
    blockerId: number,
    blockedId: number,
  ): Promise<UserBlockResponseDto> {
    if (blockerId === blockedId)
      throw new BadRequestException('Себя заблокировать нельзя.');
    try {
      const [row] = await this.prisma.$transaction([
        this.prisma.userBlock.create({
          data: { blockerId, blockedId },
          include: INCLUDE,
        }),
        this.prisma.friendship.deleteMany({
          where: {
            userAId: Math.min(blockerId, blockedId),
            userBId: Math.max(blockerId, blockedId),
          },
        }),
      ]);
      this.logger.log(
        `Пользователь заблокирован: userId=${blockerId} → userId=${blockedId}`,
      );
      return this.view(row);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002')
          throw new ConflictException('Уже заблокирован.');
        if (error.code === 'P2003')
          throw new NotFoundException('Пользователь не найден.');
      }
      throw error;
    }
  }

  public async list(blockerId: number): Promise<UserBlockResponseDto[]> {
    const rows = await this.prisma.userBlock.findMany({
      where: { blockerId },
      orderBy: { id: 'desc' },
      include: INCLUDE,
    });
    this.logger.debug(
      `Список блокировок: userId=${blockerId}, всего=${rows.length}`,
    );
    return rows.map((row) => this.view(row));
  }

  public async find(
    blockerId: number,
    id: number,
  ): Promise<UserBlockResponseDto> {
    const row = await this.prisma.userBlock.findFirst({
      where: { id, blockerId },
      include: INCLUDE,
    });
    if (!row) throw new NotFoundException('Блокировка не найдена.');
    return this.view(row);
  }

  public async remove(blockerId: number, id: number): Promise<void> {
    const { count } = await this.prisma.userBlock.deleteMany({
      where: { id, blockerId },
    });
    if (!count) throw new NotFoundException('Блокировка не найдена.');
    this.logger.log(`Блокировка снята: id=${id}, userId=${blockerId}`);
  }

  // ── Внутреннее ──────────────────────────────────────────────────────────

  private view(row: Row): UserBlockResponseDto {
    return {
      id: row.id,
      userId: row.blockedId,
      displayName: row.blocked.sportProfile?.displayName ?? 'Без имени',
      createdAt: row.createdAt,
    };
  }
}
