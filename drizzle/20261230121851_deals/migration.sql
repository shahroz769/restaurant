CREATE TABLE "deals" (
	"id" text PRIMARY KEY,
	"title" text NOT NULL,
	"ids" text[] NOT NULL,
	"active" boolean NOT NULL,
	"position" integer NOT NULL
);
--> statement-breakpoint
INSERT INTO "deals" ("id", "title", "ids", "active", "position") VALUES
    ('combo-1', 'Mixed Grill Feast', ARRAY['29','1111','113'], true, 0),
    ('combo-2', 'Biryani Lunch', ARRAY['96','666','135'], true, 1),
    ('combo-3', 'Chicken Burger Combo', ARRAY['115','777','135'], true, 2),
    ('combo-4', 'Soup & Manchurian', ARRAY['55','15'], true, 3),
    ('combo-5', 'Grilled Chicken Platter', ARRAY['40','109','999'], true, 4);
