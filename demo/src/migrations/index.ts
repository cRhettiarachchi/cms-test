import * as migration_20261127_100537_initial_survey from './20261127_100537_initial_survey';

export const migrations = [
  {
    up: migration_20261127_100537_initial_survey.up,
    down: migration_20261127_100537_initial_survey.down,
    name: '20261127_100537_initial_survey'
  },
];
