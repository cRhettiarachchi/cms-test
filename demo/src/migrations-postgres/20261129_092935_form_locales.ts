import { sql, type MigrateUpArgs, type MigrateDownArgs } from '@payloadcms/db-postgres'

// Keep the preceding ECS revision usable during a rolling deployment or image rollback.
// These are fixed identifiers from the two schema snapshots in this migration.
const localizedColumns: Record<string, string[]> = {
  forms_blocks_checkbox: ['label'],
  forms_blocks_country: ['label'],
  forms_blocks_email: ['label'],
  forms_blocks_message: ['message'],
  forms_blocks_number: ['label'],
  forms_blocks_select_options: ['label'],
  forms_blocks_select: ['label', 'default_value', 'placeholder'],
  forms_blocks_state: ['label'],
  forms_blocks_text: ['label', 'default_value'],
  forms_blocks_textarea: ['label', 'default_value'],
  forms_blocks_upload: ['label'],
  forms_emails: ['subject', 'message'],
  forms: ['title', 'submit_button_label', 'confirmation_message'],
  _forms_v_blocks_checkbox: ['label'],
  _forms_v_blocks_country: ['label'],
  _forms_v_blocks_email: ['label'],
  _forms_v_blocks_message: ['message'],
  _forms_v_blocks_number: ['label'],
  _forms_v_blocks_select_options: ['label'],
  _forms_v_blocks_select: ['label', 'default_value', 'placeholder'],
  _forms_v_blocks_state: ['label'],
  _forms_v_blocks_text: ['label', 'default_value'],
  _forms_v_blocks_textarea: ['label', 'default_value'],
  _forms_v_blocks_upload: ['label'],
  _forms_v_version_emails: ['subject', 'message'],
  _forms_v: ['version_title', 'version_submit_button_label', 'version_confirmation_message'],
}

function mirrorEnglish(table: string, columns: string[]) {
  const translations = table + '_locales'
  const names = columns.join(', ')
  const values = columns.map(column => '($1).' + column).join(', ')
  const assignments = columns.map(column => column + ' = EXCLUDED.' + column).join(', ')
  const hasCopy = columns.map(column => 'NEW.' + column + ' IS NOT NULL').join(' OR ')
  const toLocale = `INSERT INTO ${translations} (_parent_id, _locale, ${names})
    VALUES (($1).id, 'en', ${values})
    ON CONFLICT (_locale, _parent_id) DO UPDATE SET ${assignments}`
  const toParent = `UPDATE ${table} SET (${names}) = ROW(${values}) WHERE id = ($1)._parent_id`
  const clearParent = `UPDATE ${table} SET ${columns.map(column => column + ' = NULL').join(', ')} WHERE id = ($1)._parent_id`

  // New writers insert the shared row first, then its translations. Only legacy
  // inserts already carry English text. Depth guards prevent feedback on mirrors.
  return sql.raw(`
    INSERT INTO ${translations} (_parent_id, _locale, ${names})
      SELECT id, 'en', ${names} FROM ${table};
    CREATE TRIGGER survey_legacy_insert AFTER INSERT ON ${table}
      FOR EACH ROW WHEN (pg_trigger_depth() = 0 AND (${hasCopy}))
      EXECUTE FUNCTION survey_mirror_form_copy($query$${toLocale}$query$);
    CREATE TRIGGER survey_legacy_update AFTER UPDATE OF ${names} ON ${table}
      FOR EACH ROW WHEN (pg_trigger_depth() = 0)
      EXECUTE FUNCTION survey_mirror_form_copy($query$${toLocale}$query$);
    CREATE TRIGGER survey_english_write AFTER INSERT OR UPDATE ON ${translations}
      FOR EACH ROW WHEN (pg_trigger_depth() = 0 AND NEW._locale = 'en')
      EXECUTE FUNCTION survey_mirror_form_copy($query$${toParent}$query$);
    CREATE TRIGGER survey_english_delete AFTER DELETE ON ${translations}
      FOR EACH ROW WHEN (pg_trigger_depth() = 0 AND OLD._locale = 'en')
      EXECUTE FUNCTION survey_mirror_form_copy($query$${clearParent}$query$);
  `)
}

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."_locales" AS ENUM('en', 'ja');
  CREATE TYPE "public"."enum__forms_v_published_locale" AS ENUM('en', 'ja');
  CREATE TYPE "public"."enum_exports_locale" AS ENUM('all', 'en', 'ja');
  CREATE TABLE "forms_blocks_checkbox_locales" (
    "label" varchar,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" varchar NOT NULL
  );

  CREATE TABLE "forms_blocks_country_locales" (
    "label" varchar,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" varchar NOT NULL
  );

  CREATE TABLE "forms_blocks_email_locales" (
    "label" varchar,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" varchar NOT NULL
  );

  CREATE TABLE "forms_blocks_message_locales" (
    "message" jsonb,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" varchar NOT NULL
  );

  CREATE TABLE "forms_blocks_number_locales" (
    "label" varchar,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" varchar NOT NULL
  );

  CREATE TABLE "forms_blocks_select_options_locales" (
    "label" varchar,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" varchar NOT NULL
  );

  CREATE TABLE "forms_blocks_select_locales" (
    "label" varchar,
    "default_value" varchar,
    "placeholder" varchar,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" varchar NOT NULL
  );

  CREATE TABLE "forms_blocks_state_locales" (
    "label" varchar,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" varchar NOT NULL
  );

  CREATE TABLE "forms_blocks_text_locales" (
    "label" varchar,
    "default_value" varchar,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" varchar NOT NULL
  );

  CREATE TABLE "forms_blocks_textarea_locales" (
    "label" varchar,
    "default_value" varchar,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" varchar NOT NULL
  );

  CREATE TABLE "forms_blocks_upload_locales" (
    "label" varchar,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" varchar NOT NULL
  );

  CREATE TABLE "forms_emails_locales" (
    "subject" varchar DEFAULT 'You''ve received a new message.',
    "message" jsonb,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" varchar NOT NULL
  );

  CREATE TABLE "forms_locales" (
    "title" varchar,
    "submit_button_label" varchar,
    "confirmation_message" jsonb,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" integer NOT NULL
  );

  CREATE TABLE "_forms_v_blocks_checkbox_locales" (
    "label" varchar,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" integer NOT NULL
  );

  CREATE TABLE "_forms_v_blocks_country_locales" (
    "label" varchar,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" integer NOT NULL
  );

  CREATE TABLE "_forms_v_blocks_email_locales" (
    "label" varchar,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" integer NOT NULL
  );

  CREATE TABLE "_forms_v_blocks_message_locales" (
    "message" jsonb,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" integer NOT NULL
  );

  CREATE TABLE "_forms_v_blocks_number_locales" (
    "label" varchar,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" integer NOT NULL
  );

  CREATE TABLE "_forms_v_blocks_select_options_locales" (
    "label" varchar,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" integer NOT NULL
  );

  CREATE TABLE "_forms_v_blocks_select_locales" (
    "label" varchar,
    "default_value" varchar,
    "placeholder" varchar,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" integer NOT NULL
  );

  CREATE TABLE "_forms_v_blocks_state_locales" (
    "label" varchar,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" integer NOT NULL
  );

  CREATE TABLE "_forms_v_blocks_text_locales" (
    "label" varchar,
    "default_value" varchar,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" integer NOT NULL
  );

  CREATE TABLE "_forms_v_blocks_textarea_locales" (
    "label" varchar,
    "default_value" varchar,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" integer NOT NULL
  );

  CREATE TABLE "_forms_v_blocks_upload_locales" (
    "label" varchar,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" integer NOT NULL
  );

  CREATE TABLE "_forms_v_version_emails_locales" (
    "subject" varchar DEFAULT 'You''ve received a new message.',
    "message" jsonb,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" integer NOT NULL
  );

  CREATE TABLE "_forms_v_locales" (
    "version_title" varchar,
    "version_submit_button_label" varchar,
    "version_confirmation_message" jsonb,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" integer NOT NULL
  );

  ALTER TABLE "_forms_v" ADD COLUMN "snapshot" boolean;
  ALTER TABLE "_forms_v" ADD COLUMN "published_locale" "enum__forms_v_published_locale";
  ALTER TABLE "exports" ADD COLUMN "locale" "enum_exports_locale" DEFAULT 'all';
  ALTER TABLE "forms_blocks_checkbox_locales" ADD CONSTRAINT "forms_blocks_checkbox_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms_blocks_checkbox"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_country_locales" ADD CONSTRAINT "forms_blocks_country_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms_blocks_country"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_email_locales" ADD CONSTRAINT "forms_blocks_email_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms_blocks_email"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_message_locales" ADD CONSTRAINT "forms_blocks_message_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms_blocks_message"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_number_locales" ADD CONSTRAINT "forms_blocks_number_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms_blocks_number"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_select_options_locales" ADD CONSTRAINT "forms_blocks_select_options_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms_blocks_select_options"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_select_locales" ADD CONSTRAINT "forms_blocks_select_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms_blocks_select"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_state_locales" ADD CONSTRAINT "forms_blocks_state_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms_blocks_state"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_text_locales" ADD CONSTRAINT "forms_blocks_text_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms_blocks_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_textarea_locales" ADD CONSTRAINT "forms_blocks_textarea_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms_blocks_textarea"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_upload_locales" ADD CONSTRAINT "forms_blocks_upload_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms_blocks_upload"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_emails_locales" ADD CONSTRAINT "forms_emails_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms_emails"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_locales" ADD CONSTRAINT "forms_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_forms_v_blocks_checkbox_locales" ADD CONSTRAINT "_forms_v_blocks_checkbox_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_forms_v_blocks_checkbox"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_forms_v_blocks_country_locales" ADD CONSTRAINT "_forms_v_blocks_country_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_forms_v_blocks_country"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_forms_v_blocks_email_locales" ADD CONSTRAINT "_forms_v_blocks_email_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_forms_v_blocks_email"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_forms_v_blocks_message_locales" ADD CONSTRAINT "_forms_v_blocks_message_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_forms_v_blocks_message"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_forms_v_blocks_number_locales" ADD CONSTRAINT "_forms_v_blocks_number_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_forms_v_blocks_number"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_forms_v_blocks_select_options_locales" ADD CONSTRAINT "_forms_v_blocks_select_options_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_forms_v_blocks_select_options"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_forms_v_blocks_select_locales" ADD CONSTRAINT "_forms_v_blocks_select_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_forms_v_blocks_select"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_forms_v_blocks_state_locales" ADD CONSTRAINT "_forms_v_blocks_state_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_forms_v_blocks_state"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_forms_v_blocks_text_locales" ADD CONSTRAINT "_forms_v_blocks_text_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_forms_v_blocks_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_forms_v_blocks_textarea_locales" ADD CONSTRAINT "_forms_v_blocks_textarea_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_forms_v_blocks_textarea"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_forms_v_blocks_upload_locales" ADD CONSTRAINT "_forms_v_blocks_upload_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_forms_v_blocks_upload"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_forms_v_version_emails_locales" ADD CONSTRAINT "_forms_v_version_emails_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_forms_v_version_emails"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_forms_v_locales" ADD CONSTRAINT "_forms_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_forms_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "forms_blocks_checkbox_locales_locale_parent_id_unique" ON "forms_blocks_checkbox_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_checkbox_locales_parent_id_idx" ON "forms_blocks_checkbox_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "forms_blocks_country_locales_locale_parent_id_unique" ON "forms_blocks_country_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_country_locales_parent_id_idx" ON "forms_blocks_country_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "forms_blocks_email_locales_locale_parent_id_unique" ON "forms_blocks_email_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_email_locales_parent_id_idx" ON "forms_blocks_email_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "forms_blocks_message_locales_locale_parent_id_unique" ON "forms_blocks_message_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_message_locales_parent_id_idx" ON "forms_blocks_message_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "forms_blocks_number_locales_locale_parent_id_unique" ON "forms_blocks_number_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_number_locales_parent_id_idx" ON "forms_blocks_number_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "forms_blocks_select_options_locales_locale_parent_id_unique" ON "forms_blocks_select_options_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_select_options_locales_parent_id_idx" ON "forms_blocks_select_options_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "forms_blocks_select_locales_locale_parent_id_unique" ON "forms_blocks_select_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_select_locales_parent_id_idx" ON "forms_blocks_select_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "forms_blocks_state_locales_locale_parent_id_unique" ON "forms_blocks_state_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_state_locales_parent_id_idx" ON "forms_blocks_state_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "forms_blocks_text_locales_locale_parent_id_unique" ON "forms_blocks_text_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_text_locales_parent_id_idx" ON "forms_blocks_text_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "forms_blocks_textarea_locales_locale_parent_id_unique" ON "forms_blocks_textarea_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_textarea_locales_parent_id_idx" ON "forms_blocks_textarea_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "forms_blocks_upload_locales_locale_parent_id_unique" ON "forms_blocks_upload_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_upload_locales_parent_id_idx" ON "forms_blocks_upload_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "forms_emails_locales_locale_parent_id_unique" ON "forms_emails_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_emails_locales_parent_id_idx" ON "forms_emails_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "forms_locales_locale_parent_id_unique" ON "forms_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_locales_parent_id_idx" ON "forms_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_forms_v_blocks_checkbox_locales_locale_parent_id_unique" ON "_forms_v_blocks_checkbox_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_forms_v_blocks_checkbox_locales_parent_id_idx" ON "_forms_v_blocks_checkbox_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_forms_v_blocks_country_locales_locale_parent_id_unique" ON "_forms_v_blocks_country_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_forms_v_blocks_country_locales_parent_id_idx" ON "_forms_v_blocks_country_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_forms_v_blocks_email_locales_locale_parent_id_unique" ON "_forms_v_blocks_email_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_forms_v_blocks_email_locales_parent_id_idx" ON "_forms_v_blocks_email_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_forms_v_blocks_message_locales_locale_parent_id_unique" ON "_forms_v_blocks_message_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_forms_v_blocks_message_locales_parent_id_idx" ON "_forms_v_blocks_message_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_forms_v_blocks_number_locales_locale_parent_id_unique" ON "_forms_v_blocks_number_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_forms_v_blocks_number_locales_parent_id_idx" ON "_forms_v_blocks_number_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_forms_v_blocks_select_options_locales_locale_parent_id_uniq" ON "_forms_v_blocks_select_options_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_forms_v_blocks_select_options_locales_parent_id_idx" ON "_forms_v_blocks_select_options_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_forms_v_blocks_select_locales_locale_parent_id_unique" ON "_forms_v_blocks_select_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_forms_v_blocks_select_locales_parent_id_idx" ON "_forms_v_blocks_select_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_forms_v_blocks_state_locales_locale_parent_id_unique" ON "_forms_v_blocks_state_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_forms_v_blocks_state_locales_parent_id_idx" ON "_forms_v_blocks_state_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_forms_v_blocks_text_locales_locale_parent_id_unique" ON "_forms_v_blocks_text_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_forms_v_blocks_text_locales_parent_id_idx" ON "_forms_v_blocks_text_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_forms_v_blocks_textarea_locales_locale_parent_id_unique" ON "_forms_v_blocks_textarea_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_forms_v_blocks_textarea_locales_parent_id_idx" ON "_forms_v_blocks_textarea_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_forms_v_blocks_upload_locales_locale_parent_id_unique" ON "_forms_v_blocks_upload_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_forms_v_blocks_upload_locales_parent_id_idx" ON "_forms_v_blocks_upload_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_forms_v_version_emails_locales_locale_parent_id_unique" ON "_forms_v_version_emails_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_forms_v_version_emails_locales_parent_id_idx" ON "_forms_v_version_emails_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_forms_v_locales_locale_parent_id_unique" ON "_forms_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_forms_v_locales_parent_id_idx" ON "_forms_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_forms_v_snapshot_idx" ON "_forms_v" USING btree ("snapshot");
  CREATE INDEX "_forms_v_published_locale_idx" ON "_forms_v" USING btree ("published_locale");
  -- The localized email table now owns the default for new writes.
  ALTER TABLE "forms_emails" ALTER COLUMN "subject" DROP DEFAULT;
  ALTER TABLE "_forms_v_version_emails" ALTER COLUMN "subject" DROP DEFAULT;
  CREATE FUNCTION survey_mirror_form_copy() RETURNS trigger LANGUAGE plpgsql AS $trigger$
  BEGIN
    IF TG_OP = 'DELETE' THEN
      EXECUTE TG_ARGV[0] USING OLD;
    ELSE
      EXECUTE TG_ARGV[0] USING NEW;
    END IF;
    RETURN NULL;
  END;
  $trigger$;`)
  for (const [table, columns] of Object.entries(localizedColumns)) {
    await db.execute(mirrorEnglish(table, columns))
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  for (const table of Object.keys(localizedColumns)) {
    await db.execute(sql.raw(`
      DROP TRIGGER survey_legacy_insert ON ${table};
      DROP TRIGGER survey_legacy_update ON ${table};
      DROP TRIGGER survey_english_write ON ${table}_locales;
      DROP TRIGGER survey_english_delete ON ${table}_locales;
    `))
  }
  await db.execute(sql`
    DROP FUNCTION survey_mirror_form_copy();
    ALTER TABLE forms_emails ALTER COLUMN subject SET DEFAULT 'You''ve received a new message.';
    ALTER TABLE _forms_v_version_emails ALTER COLUMN subject SET DEFAULT 'You''ve received a new message.';
  `)
  await db.execute(sql`
   ALTER TABLE "forms_blocks_checkbox_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "forms_blocks_country_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "forms_blocks_email_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "forms_blocks_message_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "forms_blocks_number_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "forms_blocks_select_options_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "forms_blocks_select_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "forms_blocks_state_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "forms_blocks_text_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "forms_blocks_textarea_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "forms_blocks_upload_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "forms_emails_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "forms_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_forms_v_blocks_checkbox_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_forms_v_blocks_country_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_forms_v_blocks_email_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_forms_v_blocks_message_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_forms_v_blocks_number_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_forms_v_blocks_select_options_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_forms_v_blocks_select_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_forms_v_blocks_state_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_forms_v_blocks_text_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_forms_v_blocks_textarea_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_forms_v_blocks_upload_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_forms_v_version_emails_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_forms_v_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "forms_blocks_checkbox_locales" CASCADE;
  DROP TABLE "forms_blocks_country_locales" CASCADE;
  DROP TABLE "forms_blocks_email_locales" CASCADE;
  DROP TABLE "forms_blocks_message_locales" CASCADE;
  DROP TABLE "forms_blocks_number_locales" CASCADE;
  DROP TABLE "forms_blocks_select_options_locales" CASCADE;
  DROP TABLE "forms_blocks_select_locales" CASCADE;
  DROP TABLE "forms_blocks_state_locales" CASCADE;
  DROP TABLE "forms_blocks_text_locales" CASCADE;
  DROP TABLE "forms_blocks_textarea_locales" CASCADE;
  DROP TABLE "forms_blocks_upload_locales" CASCADE;
  DROP TABLE "forms_emails_locales" CASCADE;
  DROP TABLE "forms_locales" CASCADE;
  DROP TABLE "_forms_v_blocks_checkbox_locales" CASCADE;
  DROP TABLE "_forms_v_blocks_country_locales" CASCADE;
  DROP TABLE "_forms_v_blocks_email_locales" CASCADE;
  DROP TABLE "_forms_v_blocks_message_locales" CASCADE;
  DROP TABLE "_forms_v_blocks_number_locales" CASCADE;
  DROP TABLE "_forms_v_blocks_select_options_locales" CASCADE;
  DROP TABLE "_forms_v_blocks_select_locales" CASCADE;
  DROP TABLE "_forms_v_blocks_state_locales" CASCADE;
  DROP TABLE "_forms_v_blocks_text_locales" CASCADE;
  DROP TABLE "_forms_v_blocks_textarea_locales" CASCADE;
  DROP TABLE "_forms_v_blocks_upload_locales" CASCADE;
  DROP TABLE "_forms_v_version_emails_locales" CASCADE;
  DROP TABLE "_forms_v_locales" CASCADE;
  DROP INDEX "_forms_v_snapshot_idx";
  DROP INDEX "_forms_v_published_locale_idx";
  ALTER TABLE "_forms_v" DROP COLUMN "snapshot";
  ALTER TABLE "_forms_v" DROP COLUMN "published_locale";
  ALTER TABLE "exports" DROP COLUMN "locale";
  DROP TYPE "public"."_locales";
  DROP TYPE "public"."enum__forms_v_published_locale";
  DROP TYPE "public"."enum_exports_locale";`)
}
