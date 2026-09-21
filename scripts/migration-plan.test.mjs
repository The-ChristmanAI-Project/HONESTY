import assert from "node:assert/strict";
import { test } from "node:test";
import { isMigrationFile, migrationName, pendingMigrations } from "./migration-plan.mjs";

test("_migrations keys on basename, not path", () => {
  assert.equal(migrationName("/migrations/0002_todos.sql"), "0002_todos.sql");
  assert.equal(migrationName("migrations/nested/0001_init.sql"), "0001_init.sql");
  assert.equal(migrationName("0001_init.sql"), "0001_init.sql");
});

test("a file already applied from another directory does not re-apply", () => {
  // Basename keying is what makes that safe: a database that already recorded
  // the name must not run the same file again because it was globbed from a
  // different directory.
  assert.deepEqual(pendingMigrations(["/migrations/0001_init.sql"], ["0001_init.sql"]), []);
});

test("pending migrations are returned in name order", () => {
  assert.deepEqual(
    pendingMigrations(
      ["/migrations/0003_c.sql", "/migrations/0001_a.sql", "/migrations/0002_b.sql"],
      ["0001_a.sql"],
    ),
    [
      { name: "0002_b.sql", path: "/migrations/0002_b.sql" },
      { name: "0003_c.sql", path: "/migrations/0003_c.sql" },
    ],
  );
});

test("non-.sql entries are dropped (a readdir also yields directories)", () => {
  assert.equal(isMigrationFile("nested"), false);
  assert.deepEqual(pendingMigrations(["nested", "README.md"], []), []);
});
