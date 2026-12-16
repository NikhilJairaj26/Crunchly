/** Turns common Postgres connection failures into a next step the developer can act on. */
export function explainDbError(error: unknown, url: string) {
  const e = error as { code?: string; cause?: { code?: string }; message?: string };
  const code = e.code ?? e.cause?.code;
  const host = (() => {
    try {
      return new URL(url).host;
    } catch {
      return "the database";
    }
  })();
  if (code === "ECONNREFUSED")
    return `Couldn't reach Postgres at ${host}. Nothing is listening there.\nStart Postgres (see "Run it locally" in the README) or put a Neon connection string in DATABASE_URL.`;
  if (code === "ENOTFOUND") return `The database host in DATABASE_URL (${host}) doesn't exist. Check the connection string.`;
  if (code === "28P01") return "Postgres rejected the username or password in DATABASE_URL.";
  if (code === "3D000") return `The database named in DATABASE_URL doesn't exist on ${host}. Create it first.`;
  return `Database error: ${e.message ?? String(error)}`;
}
