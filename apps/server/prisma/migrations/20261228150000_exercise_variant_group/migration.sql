-- AlterTable
ALTER TABLE "Exercise" ADD COLUMN "variantGroup" TEXT;

-- CreateIndex
CREATE INDEX "Exercise_variantGroup_idx" ON "Exercise"("variantGroup");
