import * as migration_20261127_130539_initial_postgres from './20261127_130539_initial_postgres';
import * as migration_20261129_074316_form_import from './20261129_074316_form_import';

export const migrations = [
  {
    up: migration_20261127_130539_initial_postgres.up,
    down: migration_20261127_130539_initial_postgres.down,
    name: '20261127_130539_initial_postgres',
  },
  {
    up: migration_20261129_074316_form_import.up,
    down: migration_20261129_074316_form_import.down,
    name: '20261129_074316_form_import'
  },
];
