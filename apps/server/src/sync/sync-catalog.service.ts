import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';

import { CatalogService } from '@/catalog/catalog.service';
import { UploadService } from '@/upload/upload.service';

import { SyncCatalogResponseDto } from './dto/sync-catalog.response.dto';
import { loadSyncCatalog } from './sync-catalog.query';

@Injectable()
export class SyncCatalogService {
  private readonly logger = new Logger(`🔄 ${SyncCatalogService.name}`);

  constructor(
    private readonly prisma: PrismaService,
    private readonly catalog: CatalogService,
    private readonly uploads: UploadService,
  ) {}

  /** Справочник для офлайна: мелкие таблицы целиком, упражнения и растяжки — изменённые с since. */
  public async catalogOf(
    userId: number | undefined,
    since?: string,
  ): Promise<SyncCatalogResponseDto> {
    const startedAt = Date.now();
    // У гостя своих черновиков нет, а authorId: undefined в фильтре открыл бы чужие
    const guest = userId === undefined;
    const res = await loadSyncCatalog(this.prisma, {
      visibleExercises: guest
        ? { status: 'CATALOG' }
        : this.catalog.visibleExercises(userId),
      visibleStretches: guest
        ? { status: 'CATALOG' }
        : this.catalog.visibleStretches(userId),
      since,
      toUrl: (path) => this.uploads.toPublicUrl(path),
    });

    this.logger.log(
      `Справочник: userId=${userId ?? 'гость'}, since=${since ?? '—'}, упражнений=${res.exercises.length}/${res.exerciseIds.length}, растяжек=${res.stretches.length}/${res.stretchIds.length}, ${Date.now() - startedAt} мс`,
    );
    return res;
  }
}
