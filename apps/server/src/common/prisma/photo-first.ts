type Args = { where?: unknown; skip?: number; take?: number };

type Delegate<TFind, TCount> = {
  findMany: TFind;
  count: TCount;
};

/**
 * Обёртка делегата для paginatePrisma: записи с фото идут раньше записей без него.
 * Prisma не умеет сортировать по «есть значение», поэтому страница склеивается из двух выборок.
 */
export function photoFirst<
  TFind extends (args?: any) => PromiseLike<unknown[]>,
  TCount extends (args?: any) => PromiseLike<number>,
>(model: Delegate<TFind, TCount>): Delegate<TFind, TCount> {
  const findMany = async (args: Args = {}) => {
    const { where = {}, skip = 0, take = 0, ...rest } = args;
    const withPhoto = { AND: [where, { imagePath: { not: null } }] };
    const head = await model.findMany({
      ...rest,
      where: withPhoto,
      skip,
      take,
    });
    if (head.length === take) return head;

    const total = await model.count({ where: withPhoto });
    const tail = await model.findMany({
      ...rest,
      where: { AND: [where, { imagePath: null }] },
      skip: Math.max(0, skip - total),
      take: take - head.length,
    });
    return [...head, ...tail];
  };

  return {
    findMany: findMany as unknown as TFind,
    count: ((args?: unknown) => model.count(args)) as TCount,
  };
}
