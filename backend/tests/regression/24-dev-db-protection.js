const os = require('os');
const crypto = require('crypto');
const { fs, path, dbModule, assert } = require('../lib/harness.js');

module.exports = async function section() {
  console.log('\n--- 24. dev-db.json Protection in Seed / Test Mode ---');

  const tmpFile = path.join(os.tmpdir(), `beniffy-dev-db-test-${Date.now()}.json`);
  const sentinel = JSON.stringify({ sentinel: 'do-not-overwrite' });
  fs.writeFileSync(tmpFile, sentinel, 'utf8');
  const hashBefore = crypto.createHash('sha256').update(fs.readFileSync(tmpFile)).digest('hex');

  const savedEnv = {
    DEV_LAUNCHER: process.env.DEV_LAUNCHER,
    SEED_MODE: process.env.SEED_MODE,
    TEST_SUITE: process.env.TEST_SUITE,
    NODE_ENV: process.env.NODE_ENV,
    DEV_DB_FILE: process.env.DEV_DB_FILE
  };

  try {
    process.env.DEV_DB_FILE = tmpFile;

    // 1. DEV_LAUNCHER=true + SEED_MODE=test -> false, scheduleSave leaves temp file byte-identical
    process.env.DEV_LAUNCHER = 'true';
    process.env.SEED_MODE = 'test';
    delete process.env.TEST_SUITE;
    process.env.NODE_ENV = 'development';
    assert(dbModule.canUseDevDbFile() === false, 'canUseDevDbFile() is false when DEV_LAUNCHER=true and SEED_MODE=test');

    dbModule.scheduleSave();
    await new Promise(r => setTimeout(r, 1150));
    const hashAfter = crypto.createHash('sha256').update(fs.readFileSync(tmpFile)).digest('hex');
    assert(hashAfter === hashBefore, 'scheduleSave() leaves temp dev-db file byte-identical in seed mode');

    // 2. DEV_LAUNCHER=true, SEED_MODE unset, TEST_SUITE unset, NODE_ENV non-test
    //    -> true on in-memory dev, false when running against a real PostgreSQL DATABASE_URL
    delete process.env.SEED_MODE;
    delete process.env.TEST_SUITE;
    process.env.NODE_ENV = 'development';
    if (process.env.DATABASE_URL) {
      assert(dbModule.canUseDevDbFile() === false, 'canUseDevDbFile() is false when running on real PostgreSQL (DATABASE_URL set)');
    } else {
      assert(dbModule.canUseDevDbFile() === true, 'canUseDevDbFile() is true for normal npm run dev (mem mode, DEV_LAUNCHER=true, no seed/test env)');
    }

    // 3. TEST_SUITE=true -> false
    process.env.TEST_SUITE = 'true';
    assert(dbModule.canUseDevDbFile() === false, 'canUseDevDbFile() is false when TEST_SUITE=true');

    // 4. NODE_ENV=test -> false
    delete process.env.TEST_SUITE;
    process.env.NODE_ENV = 'test';
    assert(dbModule.canUseDevDbFile() === false, 'canUseDevDbFile() is false when NODE_ENV=test');
  } finally {
    for (const [k, v] of Object.entries(savedEnv)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
    try { fs.unlinkSync(tmpFile); } catch (_) {}
  }
};
