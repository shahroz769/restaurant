CREATE TYPE "dish_badge" AS ENUM('Popular', 'New', 'Offer');--> statement-breakpoint
ALTER TABLE "dishes" ADD COLUMN "badge" "dish_badge";
--> statement-breakpoint
-- Preserve the labels previously displayed on the original menu.
UPDATE "dishes" SET "badge" = 'Popular' WHERE "productId" IN ('1111', '19', '15', '29', '63', '96', '134');
--> statement-breakpoint
UPDATE "dishes" SET "badge" = 'New' WHERE "productId" IN ('333', '24', '54', '127');
--> statement-breakpoint
UPDATE "dishes" SET "badge" = 'Offer' WHERE "productId" IN ('777', '33', '71', '115');
