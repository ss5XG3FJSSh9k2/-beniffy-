# Beniffy Backend

## Running Tests Against Real PostgreSQL

1. Create a test database whose name ends with `_test` (required by the safety guard):
   ```bash
   createdb beniffy_test
   ```
2. Run the regression suite against it:
   ```bash
   TEST_DATABASE_URL=postgres://localhost:5432/beniffy_test npm run test:pg
   ```
   (PowerShell: `$env:TEST_DATABASE_URL="postgres://localhost:5432/beniffy_test"; npm run test:pg`)

`npm run test:pg` refuses to run if `TEST_DATABASE_URL` is unset or if the database name does not end with `_test`.
