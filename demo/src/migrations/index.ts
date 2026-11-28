import * as migration_20261127_100537_initial_survey from './20261127_100537_initial_survey';
import * as migration_20261127_110746_media_storage from './20261127_110746_media_storage';

export const migrations = [
  {
    up: migration_20261127_100537_initial_survey.up,
    down: migration_20261127_100537_initial_survey.down,
    name: '20261127_100537_initial_survey',
  },
  {
    up: migration_20261127_110746_media_storage.up,
    down: migration_20261127_110746_media_storage.down,
    name: '20261127_110746_media_storage'
  },
];
