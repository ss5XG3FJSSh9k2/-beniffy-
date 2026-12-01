const { spawnSync } = require('child_process');
const path = require('path');
const { getDbNameFromUrl } = require('../lib/integrations');

const testUrl = process.env.TEST_DATABASE_URL;
if (!testUrl) {
  console.error('Refusing to run test:pg: TEST_DATABASE_URL is not set.');
  console.error('Example: createdb beniffy_test && TEST_DATABASE_URL=postgres://postgres:postgres@localhost:5432/beniffy_test npm run test:pg');
  process.exit(1);
}

const dbName = getDbNameFromUrl(testUrl);
if (!dbName || !dbName.endsWith('_test')) {
  console.error(`Refusing to run test:pg: database name "${dbName || '(empty)'}" must end with "_test".`);
  process.exit(1);
}

const regPath = path.resolve(__dirname, '../tests/regression.js');
const result = spawnSync(process.execPath, [regPath], {
  stdio: 'inherit',
  env: {
    ...process.env,
    DATABASE_URL: testUrl
  }
});

process.exit(result.status === null ? 1 : result.status);
