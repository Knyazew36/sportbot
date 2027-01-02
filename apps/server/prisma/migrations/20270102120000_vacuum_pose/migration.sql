-- CreateEnum
CREATE TYPE "VacuumPose" AS ENUM ('LYING', 'ALL_FOURS', 'STANDING');

-- AlterTable
ALTER TABLE "VacuumSession" ADD COLUMN "pose" "VacuumPose" NOT NULL DEFAULT 'LYING';

-- До выбора позы она следовала из уровня: 1–2 лёжа, 3–4 на четвереньках, 5–6 стоя
UPDATE "VacuumSession"
SET "pose" = (CASE WHEN "level" <= 4 THEN 'ALL_FOURS' ELSE 'STANDING' END)::"VacuumPose"
WHERE "level" >= 3;
