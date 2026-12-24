-- CreateEnum
CREATE TYPE "WeightMode" AS ENUM ('TOTAL', 'PAIR', 'PER_SIDE');

-- AlterTable
ALTER TABLE "Exercise" ADD COLUMN     "weightMode" "WeightMode" NOT NULL DEFAULT 'TOTAL';

-- С гантелями обычно две сразу; исключения и остальной инвентарь ставит патч справочника 2026-12-24-weight-mode.json.
-- updatedAt двигаем, чтобы мобилка забрала записи следующим синком
UPDATE "Exercise" SET "weightMode" = 'PAIR', "updatedAt" = CURRENT_TIMESTAMP WHERE "equipment" = 'DUMBBELL';
