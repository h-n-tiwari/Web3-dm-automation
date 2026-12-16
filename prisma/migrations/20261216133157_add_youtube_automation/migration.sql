/*
  Warnings:

  - You are about to drop the column `titles` on the `YoutubeChannel` table. All the data in the column will be lost.
  - Added the required column `title` to the `YoutubeChannel` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "YoutubeChannel" DROP COLUMN "titles",
ADD COLUMN     "title" TEXT NOT NULL;
