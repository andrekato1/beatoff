CREATE TABLE "archive_comments" (
	"id" text PRIMARY KEY NOT NULL,
	"entry_id" text NOT NULL,
	"body" text NOT NULL,
	"author" text,
	"position" integer DEFAULT 0 NOT NULL,
	"hidden_by" text
);
--> statement-breakpoint
ALTER TABLE "criteria" ADD COLUMN "weight" real DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "archive_comments" ADD CONSTRAINT "archive_comments_entry_id_entries_id_fk" FOREIGN KEY ("entry_id") REFERENCES "public"."entries"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "archive_comments" ADD CONSTRAINT "archive_comments_hidden_by_users_id_fk" FOREIGN KEY ("hidden_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "archive_comments_entry_idx" ON "archive_comments" USING btree ("entry_id");