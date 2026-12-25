-- CreateEnum
CREATE TYPE "RepsReserve" AS ENUM ('NONE', 'FEW', 'MANY');

-- AlterTable
ALTER TABLE "WorkoutSet" ADD COLUMN     "reserve" "RepsReserve";

-- AlterTable
ALTER TABLE "SportProfile" ADD COLUMN     "askReserve" BOOLEAN NOT NULL DEFAULT true;
