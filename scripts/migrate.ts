/** Applies SQL migrations from ./drizzle. Run: npm run db:migrate */
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

import { explainDbError } from "./db-errors";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is missing. Copy .env.example to .env and set it.");
  process.exit(1);
}

const client = postgres(url, { max: 1, prepare: false, onnotice: () => {} });

migrate(drizzle(client), { migrationsFolder: "./drizzle" })
  .then(() => {
    console.log("Database is up to date.");
    return client.end();
  })
  .catch(async (error) => {
    console.error(explainDbError(error, url));
    await client.end({ timeout: 1 });
    process.exit(1);
  });
