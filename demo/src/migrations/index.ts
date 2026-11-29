import * as migration_20261127_100537_initial_survey from './20261127_100537_initial_survey';
import * as migration_20261127_110746_media_storage from './20261127_110746_media_storage';
import * as migration_20261129_074234_form_import from './20261129_074234_form_import';
import * as migration_20261129_092951_form_locales from './20261129_092951_form_locales';
import * as migration_20261129_100250_beachside_fields from './20261129_100250_beachside_fields';

export const migrations = [
  {
    up: migration_20261127_100537_initial_survey.up,
    down: migration_20261127_100537_initial_survey.down,
    name: '20261127_100537_initial_survey',
  },
  {
    up: migration_20261127_110746_media_storage.up,
    down: migration_20261127_110746_media_storage.down,
    name: '20261127_110746_media_storage',
  },
  {
    up: migration_20261129_074234_form_import.up,
    down: migration_20261129_074234_form_import.down,
    name: '20261129_074234_form_import',
  },
  {
    up: migration_20261129_092951_form_locales.up,
    down: migration_20261129_092951_form_locales.down,
    name: '20261129_092951_form_locales',
  },
  {
    up: migration_20261129_100250_beachside_fields.up,
    down: migration_20261129_100250_beachside_fields.down,
    name: '20261129_100250_beachside_fields'
  },
];
