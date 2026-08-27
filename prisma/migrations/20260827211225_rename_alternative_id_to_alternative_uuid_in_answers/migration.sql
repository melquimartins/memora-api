/*
  Warnings:

  - The `alternative_id` column on the `answers` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- DropForeignKey
ALTER TABLE "answers" DROP CONSTRAINT "answers_alternative_id_fkey";

-- AlterTable
ALTER TABLE "answers" DROP COLUMN "alternative_id",
ADD COLUMN     "alternative_id" UUID;

-- CreateIndex
CREATE UNIQUE INDEX "answers_alternative_id_key" ON "answers"("alternative_id");

-- AddForeignKey
ALTER TABLE "answers" ADD CONSTRAINT "answers_alternative_id_fkey" FOREIGN KEY ("alternative_id") REFERENCES "alternatives"("uuid") ON DELETE SET NULL ON UPDATE CASCADE;
