-- AlterTable
ALTER TABLE "Post" ADD COLUMN     "ctfDifficulty" TEXT,
ADD COLUMN     "ctfOs" TEXT,
ADD COLUMN     "ctfPlatform" TEXT,
ADD COLUMN     "ctfPwned" TIMESTAMP(3);
