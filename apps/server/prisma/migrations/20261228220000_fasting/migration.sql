-- CreateEnum
CREATE TYPE "FastingStreakMode" AS ENUM ('DAILY', 'WEEKLY');

-- AlterTable
ALTER TABLE "SportProfile" ADD COLUMN     "fastingEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "fastStart" TEXT NOT NULL DEFAULT '20:00',
ADD COLUMN     "fastMinutes" INTEGER NOT NULL DEFAULT 960,
ADD COLUMN     "fastRemindBefore" INTEGER NOT NULL DEFAULT 30,
ADD COLUMN     "fastRemindGoal" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "fastStreakMode" "FastingStreakMode" NOT NULL DEFAULT 'WEEKLY',
ADD COLUMN     "fastWeeklyGoal" INTEGER NOT NULL DEFAULT 5,
ADD COLUMN     "fastDisclaimerAcceptedAt" TIMESTAMP(3),
ADD COLUMN     "fastRemindedOn" DATE;

-- CreateTable
CREATE TABLE "Fast" (
    "id" SERIAL NOT NULL,
    "clientId" UUID NOT NULL DEFAULT gen_random_uuid(),
    "userId" INTEGER NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL,
    "endedAt" TIMESTAMP(3),
    "targetMinutes" INTEGER NOT NULL,
    "goalNotifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Fast_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Fast_clientId_key" ON "Fast"("clientId");

-- CreateIndex
CREATE INDEX "Fast_userId_startedAt_idx" ON "Fast"("userId", "startedAt");

-- CreateIndex
CREATE INDEX "Fast_userId_updatedAt_idx" ON "Fast"("userId", "updatedAt");

-- AddForeignKey
ALTER TABLE "Fast" ADD CONSTRAINT "Fast_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Надгробие для pull: у голодания свой userId, ветка ELSE в sync_tombstone подходит без правок
CREATE TRIGGER "Fast_sync_tombstone" AFTER DELETE ON "Fast"
  FOR EACH ROW EXECUTE FUNCTION sync_tombstone();
