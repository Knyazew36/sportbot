-- AlterEnum
ALTER TYPE "VerificationCodeType" ADD VALUE 'EMAIL_LINK';

-- AlterTable
ALTER TABLE "VerificationCode" ADD COLUMN     "email" TEXT;
