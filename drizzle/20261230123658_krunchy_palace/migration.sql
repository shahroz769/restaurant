UPDATE "store" SET "brand" = 'Krunchy Palace'
WHERE "id" = 'main' AND "brand" = 'Bait Al Ayawed';
--> statement-breakpoint
UPDATE "dishes" SET "engName" = 'Krunchy Palace Special'
WHERE "productId" IN ('28', '136') AND "engName" = 'Bait Al Ayawed Special';
