ALTER TABLE "comment" ADD COLUMN "cook_log_id" text;--> statement-breakpoint
ALTER TABLE "comment" ADD CONSTRAINT "comment_cook_log_id_cook_log_id_fk" FOREIGN KEY ("cook_log_id") REFERENCES "public"."cook_log"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "comment_cook_log_idx" ON "comment" USING btree ("cook_log_id");--> statement-breakpoint
-- Existing "I made this" notes join the recipe's single list of notes, keeping their dates.
INSERT INTO "comment" ("id", "recipe_id", "author_id", "body", "cook_log_id", "created_at")
SELECT gen_random_uuid()::text, "recipe_id", "user_id", coalesce("note", ''), "id", "created_at"
FROM "cook_log" WHERE "note" IS NOT NULL OR "photo_url" IS NOT NULL;--> statement-breakpoint
UPDATE "recipe" r SET "comment_count" = r."comment_count" + m.n
FROM (SELECT "recipe_id", count(*)::int AS n FROM "comment" WHERE "cook_log_id" IS NOT NULL GROUP BY "recipe_id") m
WHERE m."recipe_id" = r."id";--> statement-breakpoint
UPDATE "notification" n SET "comment_id" = c."id"
FROM "comment" c WHERE c."cook_log_id" = n."cook_log_id";
