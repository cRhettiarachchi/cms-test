import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`forms_blocks_divider\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_path\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`block_name\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`forms\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`forms_blocks_divider_order_idx\` ON \`forms_blocks_divider\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`forms_blocks_divider_parent_id_idx\` ON \`forms_blocks_divider\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`forms_blocks_divider_path_idx\` ON \`forms_blocks_divider\` (\`_path\`);`)
  await db.run(sql`CREATE TABLE \`forms_blocks_time_saved\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_path\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`name\` text,
  	\`with_field\` text,
  	\`without_field\` text,
  	\`block_name\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`forms\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`forms_blocks_time_saved_order_idx\` ON \`forms_blocks_time_saved\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`forms_blocks_time_saved_parent_id_idx\` ON \`forms_blocks_time_saved\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`forms_blocks_time_saved_path_idx\` ON \`forms_blocks_time_saved\` (\`_path\`);`)
  await db.run(sql`CREATE TABLE \`forms_blocks_time_saved_locales\` (
  	\`empty_text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`forms_blocks_time_saved\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`forms_blocks_time_saved_locales_locale_parent_id_unique\` ON \`forms_blocks_time_saved_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`forms_blocks_time_saved_locales_parent_id_idx\` ON \`forms_blocks_time_saved_locales\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_forms_v_blocks_divider\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_path\` text NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_uuid\` text,
  	\`block_name\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_forms_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_forms_v_blocks_divider_order_idx\` ON \`_forms_v_blocks_divider\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_forms_v_blocks_divider_parent_id_idx\` ON \`_forms_v_blocks_divider\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_forms_v_blocks_divider_path_idx\` ON \`_forms_v_blocks_divider\` (\`_path\`);`)
  await db.run(sql`CREATE TABLE \`_forms_v_blocks_time_saved\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_path\` text NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`name\` text,
  	\`with_field\` text,
  	\`without_field\` text,
  	\`_uuid\` text,
  	\`block_name\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_forms_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_forms_v_blocks_time_saved_order_idx\` ON \`_forms_v_blocks_time_saved\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_forms_v_blocks_time_saved_parent_id_idx\` ON \`_forms_v_blocks_time_saved\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_forms_v_blocks_time_saved_path_idx\` ON \`_forms_v_blocks_time_saved\` (\`_path\`);`)
  await db.run(sql`CREATE TABLE \`_forms_v_blocks_time_saved_locales\` (
  	\`empty_text\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_forms_v_blocks_time_saved\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`_forms_v_blocks_time_saved_locales_locale_parent_id_unique\` ON \`_forms_v_blocks_time_saved_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_forms_v_blocks_time_saved_locales_parent_id_idx\` ON \`_forms_v_blocks_time_saved_locales\` (\`_parent_id\`);`)
  await db.run(sql`ALTER TABLE \`forms_blocks_email\` ADD \`autocomplete\` text;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_email\` ADD \`keep_on_restart\` integer;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_email_locales\` ADD \`placeholder\` text;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_number\` ADD \`minimum\` numeric;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_number\` ADD \`step\` numeric;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_number\` ADD \`start\` numeric;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_number_locales\` ADD \`unit\` text;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_select_options\` ADD \`icon\` text;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_select_options\` ADD \`submission_value\` text;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_select\` ADD \`appearance\` text;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_select\` ADD \`multiple\` integer;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_select\` ADD \`allow_other\` integer;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_select_locales\` ADD \`other_placeholder\` text;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_select_locales\` ADD \`help\` text;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_text\` ADD \`autocomplete\` text;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_text\` ADD \`keep_on_restart\` integer;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_text_locales\` ADD \`placeholder\` text;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_textarea\` ADD \`rows\` numeric;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_textarea_locales\` ADD \`placeholder\` text;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_upload\` ADD \`image_gallery\` integer;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_upload\` ADD \`max_files\` numeric;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_upload\` ADD \`max_total_m_b\` numeric;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_upload_locales\` ADD \`help\` text;`)
  await db.run(sql`ALTER TABLE \`forms_locales\` ADD \`another_label\` text;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_email\` ADD \`autocomplete\` text;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_email\` ADD \`keep_on_restart\` integer;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_email_locales\` ADD \`placeholder\` text;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_number\` ADD \`minimum\` numeric;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_number\` ADD \`step\` numeric;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_number\` ADD \`start\` numeric;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_number_locales\` ADD \`unit\` text;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_select_options\` ADD \`icon\` text;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_select_options\` ADD \`submission_value\` text;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_select\` ADD \`appearance\` text;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_select\` ADD \`multiple\` integer;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_select\` ADD \`allow_other\` integer;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_select_locales\` ADD \`other_placeholder\` text;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_select_locales\` ADD \`help\` text;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_text\` ADD \`autocomplete\` text;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_text\` ADD \`keep_on_restart\` integer;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_text_locales\` ADD \`placeholder\` text;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_textarea\` ADD \`rows\` numeric;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_textarea_locales\` ADD \`placeholder\` text;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_upload\` ADD \`image_gallery\` integer;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_upload\` ADD \`max_files\` numeric;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_upload\` ADD \`max_total_m_b\` numeric;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_upload_locales\` ADD \`help\` text;`)
  await db.run(sql`ALTER TABLE \`_forms_v_locales\` ADD \`version_another_label\` text;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`forms_blocks_divider\`;`)
  await db.run(sql`DROP TABLE \`forms_blocks_time_saved\`;`)
  await db.run(sql`DROP TABLE \`forms_blocks_time_saved_locales\`;`)
  await db.run(sql`DROP TABLE \`_forms_v_blocks_divider\`;`)
  await db.run(sql`DROP TABLE \`_forms_v_blocks_time_saved\`;`)
  await db.run(sql`DROP TABLE \`_forms_v_blocks_time_saved_locales\`;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_email\` DROP COLUMN \`autocomplete\`;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_email\` DROP COLUMN \`keep_on_restart\`;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_email_locales\` DROP COLUMN \`placeholder\`;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_number\` DROP COLUMN \`minimum\`;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_number\` DROP COLUMN \`step\`;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_number\` DROP COLUMN \`start\`;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_number_locales\` DROP COLUMN \`unit\`;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_select_options\` DROP COLUMN \`icon\`;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_select_options\` DROP COLUMN \`submission_value\`;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_select\` DROP COLUMN \`appearance\`;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_select\` DROP COLUMN \`multiple\`;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_select\` DROP COLUMN \`allow_other\`;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_select_locales\` DROP COLUMN \`other_placeholder\`;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_select_locales\` DROP COLUMN \`help\`;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_text\` DROP COLUMN \`autocomplete\`;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_text\` DROP COLUMN \`keep_on_restart\`;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_text_locales\` DROP COLUMN \`placeholder\`;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_textarea\` DROP COLUMN \`rows\`;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_textarea_locales\` DROP COLUMN \`placeholder\`;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_upload\` DROP COLUMN \`image_gallery\`;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_upload\` DROP COLUMN \`max_files\`;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_upload\` DROP COLUMN \`max_total_m_b\`;`)
  await db.run(sql`ALTER TABLE \`forms_blocks_upload_locales\` DROP COLUMN \`help\`;`)
  await db.run(sql`ALTER TABLE \`forms_locales\` DROP COLUMN \`another_label\`;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_email\` DROP COLUMN \`autocomplete\`;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_email\` DROP COLUMN \`keep_on_restart\`;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_email_locales\` DROP COLUMN \`placeholder\`;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_number\` DROP COLUMN \`minimum\`;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_number\` DROP COLUMN \`step\`;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_number\` DROP COLUMN \`start\`;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_number_locales\` DROP COLUMN \`unit\`;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_select_options\` DROP COLUMN \`icon\`;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_select_options\` DROP COLUMN \`submission_value\`;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_select\` DROP COLUMN \`appearance\`;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_select\` DROP COLUMN \`multiple\`;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_select\` DROP COLUMN \`allow_other\`;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_select_locales\` DROP COLUMN \`other_placeholder\`;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_select_locales\` DROP COLUMN \`help\`;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_text\` DROP COLUMN \`autocomplete\`;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_text\` DROP COLUMN \`keep_on_restart\`;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_text_locales\` DROP COLUMN \`placeholder\`;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_textarea\` DROP COLUMN \`rows\`;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_textarea_locales\` DROP COLUMN \`placeholder\`;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_upload\` DROP COLUMN \`image_gallery\`;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_upload\` DROP COLUMN \`max_files\`;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_upload\` DROP COLUMN \`max_total_m_b\`;`)
  await db.run(sql`ALTER TABLE \`_forms_v_blocks_upload_locales\` DROP COLUMN \`help\`;`)
  await db.run(sql`ALTER TABLE \`_forms_v_locales\` DROP COLUMN \`version_another_label\`;`)
}
