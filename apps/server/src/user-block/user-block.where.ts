import { Prisma } from '@/generated/prisma/client';

/** Программа, автора которой зритель не блокировал. Шаблоны без владельца проходят. */
export const notBlockedAuthor = (
  viewerId: number,
): Prisma.ProgramWhereInput => ({
  OR: [
    { ownerId: null },
    { owner: { is: { blockedBy: { none: { blockerId: viewerId } } } } },
  ],
});
