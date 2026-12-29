-- Уведомление о начале периода без еды
ALTER TABLE "SportProfile" ADD COLUMN "fastRemindStart" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "fastStartRemindedAt" TIMESTAMP(3);
