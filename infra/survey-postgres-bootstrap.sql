\set ON_ERROR_STOP on
BEGIN;

DO $bootstrap$
BEGIN
  IF current_database() <> 'beachside' OR current_user <> 'survey_admin' THEN
    RAISE EXCEPTION 'Connect to the beachside database as survey_admin';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext('beachside-survey/db-app'));
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'survey_app') THEN
    CREATE ROLE survey_app LOGIN;
  END IF;
END
$bootstrap$;

GRANT CONNECT ON DATABASE beachside TO survey_app;
GRANT USAGE, CREATE ON SCHEMA public TO survey_app;
SET LOCAL password_encryption = 'scram-sha-256';
\password survey_app
COMMIT;
