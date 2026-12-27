-- AlterTable
ALTER TABLE "Complex" ADD COLUMN "variantOfId" INTEGER;

-- CreateIndex
CREATE INDEX "Complex_variantOfId_idx" ON "Complex"("variantOfId");

-- AddForeignKey
ALTER TABLE "Complex" ADD CONSTRAINT "Complex_variantOfId_fkey" FOREIGN KEY ("variantOfId") REFERENCES "Complex"("id") ON DELETE SET NULL ON UPDATE CASCADE;
