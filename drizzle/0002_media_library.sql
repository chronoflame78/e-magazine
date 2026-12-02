CREATE TABLE "article_media" (
	"article_id" integer NOT NULL,
	"locale" "locale" NOT NULL,
	"media_id" integer NOT NULL,
	CONSTRAINT "article_media_article_id_locale_media_id_pk" PRIMARY KEY("article_id","locale","media_id")
);
--> statement-breakpoint
ALTER TABLE "media" ADD COLUMN "variant_widths" integer[] DEFAULT '{}'::integer[] NOT NULL;--> statement-breakpoint
ALTER TABLE "article_media" ADD CONSTRAINT "article_media_article_id_articles_id_fk" FOREIGN KEY ("article_id") REFERENCES "public"."articles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "article_media" ADD CONSTRAINT "article_media_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "article_media_media_idx" ON "article_media" USING btree ("media_id");