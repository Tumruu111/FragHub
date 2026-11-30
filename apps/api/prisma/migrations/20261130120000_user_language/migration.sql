-- Which language to email each customer in. Existing accounts start in
-- Mongolian, the shop's default, until they use the language switch.

-- CreateEnum
CREATE TYPE "Language" AS ENUM ('mn', 'en');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "lang" "Language" NOT NULL DEFAULT 'mn';
