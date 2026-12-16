/** Applies SQL migrations from ./drizzle. Run: npm run db:migrate */
import { migrate as migratePg } from "drizzle-orm/postgres-js/migrator";
import { migrate as migrateLite } from "drizzle-orm/pglite/migrator";

import { eq, isNull } from "drizzle-orm";

import { connect } from "../lib/db/connect";
import { ingredient } from "../lib/db/schema";
import { pantryKey } from "../lib/pantry";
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
    // Recipes written before the pantry existed: work out each ingredient's pantry key once.
    const pending = await conn.db.select({ id: ingredient.id, name: ingredient.name }).from(ingredient).where(isNull(ingredient.item));
    for (const row of pending) {
      const key = pantryKey(row.name);
      if (key) await conn.db.update(ingredient).set({ item: key }).where(eq(ingredient.id, row.id));
    }
    if (pending.length) console.log(`Matched ${pending.length} ingredients to the pantry.`);
    console.log(conn.kind === "pglite" ? `Database is up to date (embedded, ${url!.slice(7)}).` : "Database is up to date.");
  } catch (error) {
    console.error(explainDbError(error, url!));
    process.exitCode = 1;
  } finally {
    await conn.close();
  }
}

main();
