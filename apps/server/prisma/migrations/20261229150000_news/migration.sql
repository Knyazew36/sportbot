-- CreateEnum
CREATE TYPE "NewsDeliveryStatus" AS ENUM ('PENDING', 'SENDING', 'SENT', 'FAILED');

-- AlterTable
ALTER TABLE "SportProfile" ADD COLUMN     "newsEnabled" BOOLEAN NOT NULL DEFAULT true;

-- CreateTable
CREATE TABLE "News" (
    "id" SERIAL NOT NULL,
    "text" TEXT NOT NULL,
    "openApp" BOOLEAN NOT NULL DEFAULT false,
    "linkText" TEXT,
    "linkUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),

    CONSTRAINT "News_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NewsDelivery" (
    "newsId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "status" "NewsDeliveryStatus" NOT NULL DEFAULT 'PENDING',

    CONSTRAINT "NewsDelivery_pkey" PRIMARY KEY ("newsId","userId")
);

-- CreateIndex
CREATE INDEX "NewsDelivery_newsId_status_idx" ON "NewsDelivery"("newsId", "status");

-- AddForeignKey
ALTER TABLE "NewsDelivery" ADD CONSTRAINT "NewsDelivery_newsId_fkey" FOREIGN KEY ("newsId") REFERENCES "News"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NewsDelivery" ADD CONSTRAINT "NewsDelivery_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

