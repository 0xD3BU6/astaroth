/*
  Warnings:

  - You are about to drop the column `ctfDifficulty` on the `Post` table. All the data in the column will be lost.
  - You are about to drop the column `ctfOs` on the `Post` table. All the data in the column will be lost.
  - You are about to drop the column `ctfPlatform` on the `Post` table. All the data in the column will be lost.
  - You are about to drop the column `ctfSolved` on the `Post` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Post" DROP COLUMN "ctfDifficulty",
DROP COLUMN "ctfOs",
DROP COLUMN "ctfPlatform",
DROP COLUMN "ctfSolved",
ADD COLUMN     "projectRepo" TEXT,
ADD COLUMN     "projectShipped" TIMESTAMP(3),
ADD COLUMN     "projectStack" TEXT,
ADD COLUMN     "projectStatus" TEXT;
