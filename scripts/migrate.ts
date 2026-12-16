/** Applies SQL migrations from ./drizzle. Run: npm run db:migrate */
import { migrate as migratePg } from "drizzle-orm/postgres-js/migrator";
import { migrate as migrateLite } from "drizzle-orm/pglite/migrator";

import { connect } from "../lib/db/connect";
import { explainDbError } from "./db-errors";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is missing. Copy .env.example to .env and set it.");
  process.exit(1);
}

async function main() {
  const conn = connect(url!);
  try {
    const run = conn.kind === "pglite" ? migrateLite : migratePg;
    await run(conn.db as never, { migrationsFolder: "./drizzle" });
    console.log(conn.kind === "pglite" ? `Database is up to date (embedded, ${url!.slice(7)}).` : "Database is up to date.");
  } catch (error) {
    console.error(explainDbError(error, url!));
    process.exitCode = 1;
  } finally {
    await conn.close();
  }
}

main();
