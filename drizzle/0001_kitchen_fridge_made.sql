ALTER TYPE "public"."notification_type" ADD VALUE 'made';--> statement-breakpoint
CREATE TABLE "cook_log" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"recipe_id" text NOT NULL,
	"photo_url" text,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "fridge_item" (
	"user_id" text NOT NULL,
	"item" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "fridge_item_user_id_item_pk" PRIMARY KEY("user_id","item")
);
--> statement-breakpoint
ALTER TABLE "ingredient" ADD COLUMN "item" text;--> statement-breakpoint
ALTER TABLE "notification" ADD COLUMN "cook_log_id" text;--> statement-breakpoint
ALTER TABLE "recipe" ADD COLUMN "gear" text[] DEFAULT '{}'::text[] NOT NULL;--> statement-breakpoint
ALTER TABLE "recipe" ADD COLUMN "cost_per_serving" integer;--> statement-breakpoint
ALTER TABLE "recipe" ADD COLUMN "made_count" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "kitchen_gear" text[] DEFAULT '{}'::text[] NOT NULL;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "diet" text DEFAULT 'any' NOT NULL;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "onboarded_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "cook_log" ADD CONSTRAINT "cook_log_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cook_log" ADD CONSTRAINT "cook_log_recipe_id_recipe_id_fk" FOREIGN KEY ("recipe_id") REFERENCES "public"."recipe"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fridge_item" ADD CONSTRAINT "fridge_item_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "cook_log_recipe_idx" ON "cook_log" USING btree ("recipe_id","created_at");--> statement-breakpoint
CREATE INDEX "cook_log_user_idx" ON "cook_log" USING btree ("user_id","created_at");--> statement-breakpoint
ALTER TABLE "notification" ADD CONSTRAINT "notification_cook_log_id_cook_log_id_fk" FOREIGN KEY ("cook_log_id") REFERENCES "public"."cook_log"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ingredient_item_idx" ON "ingredient" USING btree ("item");