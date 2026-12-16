/** Only allow redirects back into this site (blocks open redirects like //evil.com). */
export function safeNext(next: string | undefined) {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/";
}
