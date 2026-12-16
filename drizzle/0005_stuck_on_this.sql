CREATE TABLE "question_stuck" (
	"user_id" text NOT NULL,
	"question_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "question_stuck_user_id_question_id_pk" PRIMARY KEY("user_id","question_id")
);
--> statement-breakpoint
ALTER TABLE "question" ADD COLUMN "stuck_count" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "question_stuck" ADD CONSTRAINT "question_stuck_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question_stuck" ADD CONSTRAINT "question_stuck_question_id_question_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."question"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "question_stuck_question_idx" ON "question_stuck" USING btree ("question_id");