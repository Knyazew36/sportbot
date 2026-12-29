-- AlterTable
ALTER TABLE "News" ADD COLUMN     "screen" TEXT,
ADD COLUMN     "screenText" TEXT;

UPDATE "News" SET "screen" = 'home' WHERE "openApp";

ALTER TABLE "News" DROP COLUMN "openApp";
