-- Гость приложения пишет без аккаунта
ALTER TABLE "Feedback" ALTER COLUMN "userId" DROP NOT NULL;
