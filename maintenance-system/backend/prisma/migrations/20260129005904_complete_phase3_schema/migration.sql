/*
  Warnings:

  - You are about to drop the column `feedback` on the `ratings` table. All the data in the column will be lost.
  - You are about to drop the column `rating` on the `ratings` table. All the data in the column will be lost.
  - You are about to drop the column `user_id` on the `ratings` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[request_id]` on the table `ratings` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `requester_id` to the `ratings` table without a default value. This is not possible if the table is not empty.
  - Added the required column `technician_id` to the `ratings` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "ratings" DROP CONSTRAINT "ratings_request_id_fkey";

-- DropForeignKey
ALTER TABLE "ratings" DROP CONSTRAINT "ratings_user_id_fkey";

-- AlterTable
ALTER TABLE "ratings" DROP COLUMN "feedback",
DROP COLUMN "rating",
DROP COLUMN "user_id",
ADD COLUMN     "comment" TEXT,
ADD COLUMN     "requester_id" TEXT NOT NULL,
ADD COLUMN     "score" INTEGER NOT NULL DEFAULT 5,
ADD COLUMN     "technician_id" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "spare_parts" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "unit" TEXT NOT NULL DEFAULT 'pcs',
    "stock" INTEGER NOT NULL DEFAULT 0,
    "min_stock" INTEGER NOT NULL DEFAULT 5,
    "cost" DECIMAL(10,2),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "spare_parts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "spare_part_usage" (
    "id" TEXT NOT NULL,
    "request_id" TEXT NOT NULL,
    "part_id" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "spare_part_usage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "checklists" (
    "id" TEXT NOT NULL,
    "request_id" TEXT NOT NULL,
    "item" TEXT NOT NULL,
    "is_completed" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "checklists_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "spare_parts_name_key" ON "spare_parts"("name");

-- CreateIndex
CREATE UNIQUE INDEX "ratings_request_id_key" ON "ratings"("request_id");

-- AddForeignKey
ALTER TABLE "spare_part_usage" ADD CONSTRAINT "spare_part_usage_request_id_fkey" FOREIGN KEY ("request_id") REFERENCES "maintenance_requests"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "spare_part_usage" ADD CONSTRAINT "spare_part_usage_part_id_fkey" FOREIGN KEY ("part_id") REFERENCES "spare_parts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ratings" ADD CONSTRAINT "ratings_request_id_fkey" FOREIGN KEY ("request_id") REFERENCES "maintenance_requests"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ratings" ADD CONSTRAINT "ratings_requester_id_fkey" FOREIGN KEY ("requester_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ratings" ADD CONSTRAINT "ratings_technician_id_fkey" FOREIGN KEY ("technician_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "checklists" ADD CONSTRAINT "checklists_request_id_fkey" FOREIGN KEY ("request_id") REFERENCES "maintenance_requests"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
