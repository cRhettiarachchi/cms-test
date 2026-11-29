import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_forms_blocks_select_options_icon" AS ENUM('globe', 'store', 'flag_jp', 'flag_eu', 'flag_sea', 'flag_global');
  CREATE TYPE "public"."enum_forms_blocks_select_appearance" AS ENUM('dropdown', 'chips', 'quarters');
  CREATE TYPE "public"."enum__forms_v_blocks_select_options_icon" AS ENUM('globe', 'store', 'flag_jp', 'flag_eu', 'flag_sea', 'flag_global');
  CREATE TYPE "public"."enum__forms_v_blocks_select_appearance" AS ENUM('dropdown', 'chips', 'quarters');
  CREATE TABLE "forms_blocks_divider" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "forms_blocks_time_saved" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"with_field" varchar,
  	"without_field" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "forms_blocks_time_saved_locales" (
  	"empty_text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "_forms_v_blocks_divider" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_forms_v_blocks_time_saved" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"with_field" varchar,
  	"without_field" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_forms_v_blocks_time_saved_locales" (
  	"empty_text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "forms_blocks_email" ADD COLUMN "autocomplete" varchar;
  ALTER TABLE "forms_blocks_email" ADD COLUMN "keep_on_restart" boolean;
  ALTER TABLE "forms_blocks_email_locales" ADD COLUMN "placeholder" varchar;
  ALTER TABLE "forms_blocks_number" ADD COLUMN "minimum" numeric;
  ALTER TABLE "forms_blocks_number" ADD COLUMN "step" numeric;
  ALTER TABLE "forms_blocks_number" ADD COLUMN "start" numeric;
  ALTER TABLE "forms_blocks_number_locales" ADD COLUMN "unit" varchar;
  ALTER TABLE "forms_blocks_select_options" ADD COLUMN "icon" "enum_forms_blocks_select_options_icon";
  ALTER TABLE "forms_blocks_select_options" ADD COLUMN "submission_value" varchar;
  ALTER TABLE "forms_blocks_select" ADD COLUMN "appearance" "enum_forms_blocks_select_appearance";
  ALTER TABLE "forms_blocks_select" ADD COLUMN "multiple" boolean;
  ALTER TABLE "forms_blocks_select" ADD COLUMN "allow_other" boolean;
  ALTER TABLE "forms_blocks_select_locales" ADD COLUMN "other_placeholder" varchar;
  ALTER TABLE "forms_blocks_select_locales" ADD COLUMN "help" varchar;
  ALTER TABLE "forms_blocks_text" ADD COLUMN "autocomplete" varchar;
  ALTER TABLE "forms_blocks_text" ADD COLUMN "keep_on_restart" boolean;
  ALTER TABLE "forms_blocks_text_locales" ADD COLUMN "placeholder" varchar;
  ALTER TABLE "forms_blocks_textarea" ADD COLUMN "rows" numeric;
  ALTER TABLE "forms_blocks_textarea_locales" ADD COLUMN "placeholder" varchar;
  ALTER TABLE "forms_blocks_upload" ADD COLUMN "image_gallery" boolean;
  ALTER TABLE "forms_blocks_upload" ADD COLUMN "max_files" numeric;
  ALTER TABLE "forms_blocks_upload" ADD COLUMN "max_total_m_b" numeric;
  ALTER TABLE "forms_blocks_upload_locales" ADD COLUMN "help" varchar;
  ALTER TABLE "forms_locales" ADD COLUMN "another_label" varchar;
  ALTER TABLE "_forms_v_blocks_email" ADD COLUMN "autocomplete" varchar;
  ALTER TABLE "_forms_v_blocks_email" ADD COLUMN "keep_on_restart" boolean;
  ALTER TABLE "_forms_v_blocks_email_locales" ADD COLUMN "placeholder" varchar;
  ALTER TABLE "_forms_v_blocks_number" ADD COLUMN "minimum" numeric;
  ALTER TABLE "_forms_v_blocks_number" ADD COLUMN "step" numeric;
  ALTER TABLE "_forms_v_blocks_number" ADD COLUMN "start" numeric;
  ALTER TABLE "_forms_v_blocks_number_locales" ADD COLUMN "unit" varchar;
  ALTER TABLE "_forms_v_blocks_select_options" ADD COLUMN "icon" "enum__forms_v_blocks_select_options_icon";
  ALTER TABLE "_forms_v_blocks_select_options" ADD COLUMN "submission_value" varchar;
  ALTER TABLE "_forms_v_blocks_select" ADD COLUMN "appearance" "enum__forms_v_blocks_select_appearance";
  ALTER TABLE "_forms_v_blocks_select" ADD COLUMN "multiple" boolean;
  ALTER TABLE "_forms_v_blocks_select" ADD COLUMN "allow_other" boolean;
  ALTER TABLE "_forms_v_blocks_select_locales" ADD COLUMN "other_placeholder" varchar;
  ALTER TABLE "_forms_v_blocks_select_locales" ADD COLUMN "help" varchar;
  ALTER TABLE "_forms_v_blocks_text" ADD COLUMN "autocomplete" varchar;
  ALTER TABLE "_forms_v_blocks_text" ADD COLUMN "keep_on_restart" boolean;
  ALTER TABLE "_forms_v_blocks_text_locales" ADD COLUMN "placeholder" varchar;
  ALTER TABLE "_forms_v_blocks_textarea" ADD COLUMN "rows" numeric;
  ALTER TABLE "_forms_v_blocks_textarea_locales" ADD COLUMN "placeholder" varchar;
  ALTER TABLE "_forms_v_blocks_upload" ADD COLUMN "image_gallery" boolean;
  ALTER TABLE "_forms_v_blocks_upload" ADD COLUMN "max_files" numeric;
  ALTER TABLE "_forms_v_blocks_upload" ADD COLUMN "max_total_m_b" numeric;
  ALTER TABLE "_forms_v_blocks_upload_locales" ADD COLUMN "help" varchar;
  ALTER TABLE "_forms_v_locales" ADD COLUMN "version_another_label" varchar;
  ALTER TABLE "forms_blocks_divider" ADD CONSTRAINT "forms_blocks_divider_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_time_saved" ADD CONSTRAINT "forms_blocks_time_saved_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_time_saved_locales" ADD CONSTRAINT "forms_blocks_time_saved_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms_blocks_time_saved"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_forms_v_blocks_divider" ADD CONSTRAINT "_forms_v_blocks_divider_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_forms_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_forms_v_blocks_time_saved" ADD CONSTRAINT "_forms_v_blocks_time_saved_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_forms_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_forms_v_blocks_time_saved_locales" ADD CONSTRAINT "_forms_v_blocks_time_saved_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_forms_v_blocks_time_saved"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "forms_blocks_divider_order_idx" ON "forms_blocks_divider" USING btree ("_order");
  CREATE INDEX "forms_blocks_divider_parent_id_idx" ON "forms_blocks_divider" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_divider_path_idx" ON "forms_blocks_divider" USING btree ("_path");
  CREATE INDEX "forms_blocks_time_saved_order_idx" ON "forms_blocks_time_saved" USING btree ("_order");
  CREATE INDEX "forms_blocks_time_saved_parent_id_idx" ON "forms_blocks_time_saved" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_time_saved_path_idx" ON "forms_blocks_time_saved" USING btree ("_path");
  CREATE UNIQUE INDEX "forms_blocks_time_saved_locales_locale_parent_id_unique" ON "forms_blocks_time_saved_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_time_saved_locales_parent_id_idx" ON "forms_blocks_time_saved_locales" USING btree ("_parent_id");
  CREATE INDEX "_forms_v_blocks_divider_order_idx" ON "_forms_v_blocks_divider" USING btree ("_order");
  CREATE INDEX "_forms_v_blocks_divider_parent_id_idx" ON "_forms_v_blocks_divider" USING btree ("_parent_id");
  CREATE INDEX "_forms_v_blocks_divider_path_idx" ON "_forms_v_blocks_divider" USING btree ("_path");
  CREATE INDEX "_forms_v_blocks_time_saved_order_idx" ON "_forms_v_blocks_time_saved" USING btree ("_order");
  CREATE INDEX "_forms_v_blocks_time_saved_parent_id_idx" ON "_forms_v_blocks_time_saved" USING btree ("_parent_id");
  CREATE INDEX "_forms_v_blocks_time_saved_path_idx" ON "_forms_v_blocks_time_saved" USING btree ("_path");
  CREATE UNIQUE INDEX "_forms_v_blocks_time_saved_locales_locale_parent_id_unique" ON "_forms_v_blocks_time_saved_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_forms_v_blocks_time_saved_locales_parent_id_idx" ON "_forms_v_blocks_time_saved_locales" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "forms_blocks_divider" CASCADE;
  DROP TABLE "forms_blocks_time_saved" CASCADE;
  DROP TABLE "forms_blocks_time_saved_locales" CASCADE;
  DROP TABLE "_forms_v_blocks_divider" CASCADE;
  DROP TABLE "_forms_v_blocks_time_saved" CASCADE;
  DROP TABLE "_forms_v_blocks_time_saved_locales" CASCADE;
  ALTER TABLE "forms_blocks_email" DROP COLUMN "autocomplete";
  ALTER TABLE "forms_blocks_email" DROP COLUMN "keep_on_restart";
  ALTER TABLE "forms_blocks_email_locales" DROP COLUMN "placeholder";
  ALTER TABLE "forms_blocks_number" DROP COLUMN "minimum";
  ALTER TABLE "forms_blocks_number" DROP COLUMN "step";
  ALTER TABLE "forms_blocks_number" DROP COLUMN "start";
  ALTER TABLE "forms_blocks_number_locales" DROP COLUMN "unit";
  ALTER TABLE "forms_blocks_select_options" DROP COLUMN "icon";
  ALTER TABLE "forms_blocks_select_options" DROP COLUMN "submission_value";
  ALTER TABLE "forms_blocks_select" DROP COLUMN "appearance";
  ALTER TABLE "forms_blocks_select" DROP COLUMN "multiple";
  ALTER TABLE "forms_blocks_select" DROP COLUMN "allow_other";
  ALTER TABLE "forms_blocks_select_locales" DROP COLUMN "other_placeholder";
  ALTER TABLE "forms_blocks_select_locales" DROP COLUMN "help";
  ALTER TABLE "forms_blocks_text" DROP COLUMN "autocomplete";
  ALTER TABLE "forms_blocks_text" DROP COLUMN "keep_on_restart";
  ALTER TABLE "forms_blocks_text_locales" DROP COLUMN "placeholder";
  ALTER TABLE "forms_blocks_textarea" DROP COLUMN "rows";
  ALTER TABLE "forms_blocks_textarea_locales" DROP COLUMN "placeholder";
  ALTER TABLE "forms_blocks_upload" DROP COLUMN "image_gallery";
  ALTER TABLE "forms_blocks_upload" DROP COLUMN "max_files";
  ALTER TABLE "forms_blocks_upload" DROP COLUMN "max_total_m_b";
  ALTER TABLE "forms_blocks_upload_locales" DROP COLUMN "help";
  ALTER TABLE "forms_locales" DROP COLUMN "another_label";
  ALTER TABLE "_forms_v_blocks_email" DROP COLUMN "autocomplete";
  ALTER TABLE "_forms_v_blocks_email" DROP COLUMN "keep_on_restart";
  ALTER TABLE "_forms_v_blocks_email_locales" DROP COLUMN "placeholder";
  ALTER TABLE "_forms_v_blocks_number" DROP COLUMN "minimum";
  ALTER TABLE "_forms_v_blocks_number" DROP COLUMN "step";
  ALTER TABLE "_forms_v_blocks_number" DROP COLUMN "start";
  ALTER TABLE "_forms_v_blocks_number_locales" DROP COLUMN "unit";
  ALTER TABLE "_forms_v_blocks_select_options" DROP COLUMN "icon";
  ALTER TABLE "_forms_v_blocks_select_options" DROP COLUMN "submission_value";
  ALTER TABLE "_forms_v_blocks_select" DROP COLUMN "appearance";
  ALTER TABLE "_forms_v_blocks_select" DROP COLUMN "multiple";
  ALTER TABLE "_forms_v_blocks_select" DROP COLUMN "allow_other";
  ALTER TABLE "_forms_v_blocks_select_locales" DROP COLUMN "other_placeholder";
  ALTER TABLE "_forms_v_blocks_select_locales" DROP COLUMN "help";
  ALTER TABLE "_forms_v_blocks_text" DROP COLUMN "autocomplete";
  ALTER TABLE "_forms_v_blocks_text" DROP COLUMN "keep_on_restart";
  ALTER TABLE "_forms_v_blocks_text_locales" DROP COLUMN "placeholder";
  ALTER TABLE "_forms_v_blocks_textarea" DROP COLUMN "rows";
  ALTER TABLE "_forms_v_blocks_textarea_locales" DROP COLUMN "placeholder";
  ALTER TABLE "_forms_v_blocks_upload" DROP COLUMN "image_gallery";
  ALTER TABLE "_forms_v_blocks_upload" DROP COLUMN "max_files";
  ALTER TABLE "_forms_v_blocks_upload" DROP COLUMN "max_total_m_b";
  ALTER TABLE "_forms_v_blocks_upload_locales" DROP COLUMN "help";
  ALTER TABLE "_forms_v_locales" DROP COLUMN "version_another_label";
  DROP TYPE "public"."enum_forms_blocks_select_options_icon";
  DROP TYPE "public"."enum_forms_blocks_select_appearance";
  DROP TYPE "public"."enum__forms_v_blocks_select_options_icon";
  DROP TYPE "public"."enum__forms_v_blocks_select_appearance";`)
}
