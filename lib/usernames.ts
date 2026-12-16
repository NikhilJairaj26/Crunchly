export const USERNAME_PATTERN = /^[a-z0-9_]{3,24}$/i;

/** Routes that would collide with a profile URL or impersonate the app. */
export const RESERVED_USERNAMES = new Set([
  "admin",
  "api",
  "app",
  "crunchly",
  "explore",
  "feed",
  "help",
  "login",
  "me",
  "new",
  "notifications",
  "recipes",
  "register",
  "saved",
  "search",
  "settings",
  "support",
]);

export function generateUsernameBase(seed: string) {
  const cleaned = seed
    .normalize("NFKD")
    .replace(/[^\w\s]/g, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_]/g, "")
    .slice(0, 20);
  const base = cleaned.length >= 3 ? cleaned : `cook_${cleaned}`.slice(0, 20);
  return RESERVED_USERNAMES.has(base) ? `${base}_cook` : base;
}
