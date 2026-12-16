/** Gives someone the admin panel. Run: npm run make-admin -- someone@example.com */
import { eq } from "drizzle-orm";

import { connect } from "../lib/db/connect";
import { auditLog, user } from "../lib/db/schema";
import { explainDbError } from "./db-errors";

const url = process.env.DATABASE_URL;
const email = process.argv[2]?.trim().toLowerCase();

async function main() {
  if (!url) throw new Error("DATABASE_URL is missing. Copy .env.example to .env and set it.");
  if (!email?.includes("@")) throw new Error("Say whose account: npm run make-admin -- someone@example.com");
  const conn = connect(url);
  try {
    const [u] = await conn.db.update(user).set({ role: "admin" }).where(eq(user.email, email)).returning({ id: user.id, username: user.username });
    if (!u) {
      console.error(`No account with ${email} on this database. Sign up on the site first, then run this again.`);
      process.exitCode = 1;
      return;
    }
    await conn.db.insert(auditLog).values({ action: "make_admin", targetType: "user", targetId: u.id, detail: `@${u.username}, from the command line` });
    console.log(`@${u.username} is an admin now. The panel is at /admin.`);
  } catch (error) {
    console.error(explainDbError(error, url));
    process.exitCode = 1;
  } finally {
    await conn.close();
  }
}

main().catch((e: Error) => {
  console.error(e.message);
  process.exit(1);
});
