/*
  Warnings:

  - You are about to drop the column `alternative_id` on the `answers` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "answers" DROP CONSTRAINT "answers_alternative_id_fkey";

-- DropIndex
DROP INDEX "answers_alternative_id_key";

-- AlterTable
ALTER TABLE "answers" DROP COLUMN "alternative_id",
ADD COLUMN     "alternative_uuids" TEXT[];
