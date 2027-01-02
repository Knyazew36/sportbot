-- CreateTable
CREATE TABLE "VacuumSession" (
    "id" SERIAL NOT NULL,
    "clientId" UUID NOT NULL DEFAULT gen_random_uuid(),
    "userId" INTEGER NOT NULL,
    "date" DATE NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL,
    "level" INTEGER NOT NULL,
    "targetHolds" INTEGER NOT NULL,
    "targetSeconds" INTEGER NOT NULL,
    "holds" INTEGER[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VacuumSession_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "VacuumSession_clientId_key" ON "VacuumSession"("clientId");

-- CreateIndex
CREATE INDEX "VacuumSession_userId_startedAt_idx" ON "VacuumSession"("userId", "startedAt");

-- CreateIndex
CREATE INDEX "VacuumSession_userId_updatedAt_idx" ON "VacuumSession"("userId", "updatedAt");

-- AddForeignKey
ALTER TABLE "VacuumSession" ADD CONSTRAINT "VacuumSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Надгробие для pull: у занятия свой userId, ветка ELSE в sync_tombstone подходит без правок
CREATE TRIGGER "VacuumSession_sync_tombstone" AFTER DELETE ON "VacuumSession"
  FOR EACH ROW EXECUTE FUNCTION sync_tombstone();
