import * as migration_20261127_130539_initial_postgres from './20261127_130539_initial_postgres';

export const migrations = [
  {
    up: migration_20261127_130539_initial_postgres.up,
    down: migration_20261127_130539_initial_postgres.down,
    name: '20261127_130539_initial_postgres'
  },
];
