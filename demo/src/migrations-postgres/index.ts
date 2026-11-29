import * as migration_20261127_130539_initial_postgres from './20261127_130539_initial_postgres';
import * as migration_20261129_074316_form_import from './20261129_074316_form_import';
import * as migration_20261129_092935_form_locales from './20261129_092935_form_locales';
import * as migration_20261129_100251_beachside_fields from './20261129_100251_beachside_fields';
import * as migration_20261129_102400_publish_beachside_sheet from './20261129_102400_publish_beachside_sheet';

export const migrations = [
  {
    up: migration_20261127_130539_initial_postgres.up,
    down: migration_20261127_130539_initial_postgres.down,
    name: '20261127_130539_initial_postgres',
  },
  {
    up: migration_20261129_074316_form_import.up,
    down: migration_20261129_074316_form_import.down,
    name: '20261129_074316_form_import',
  },
  {
    up: migration_20261129_092935_form_locales.up,
    down: migration_20261129_092935_form_locales.down,
    name: '20261129_092935_form_locales',
  },
  {
    up: migration_20261129_100251_beachside_fields.up,
    down: migration_20261129_100251_beachside_fields.down,
    name: '20261129_100251_beachside_fields'
  },
  {
    up: migration_20261129_102400_publish_beachside_sheet.up,
    down: migration_20261129_102400_publish_beachside_sheet.down,
    name: '20261129_102400_publish_beachside_sheet',
  },
];
