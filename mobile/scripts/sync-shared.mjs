// Copies the platform-neutral helpers from the web app so both apps share one source of truth.
// Run: npm run sync-shared
import { copyFileSync, mkdirSync } from "node:fs";

const files = ["types.ts", "format.ts", "covers.ts", "parse-ingredient.ts", "brand.ts", "pantry.ts", "kitchen.ts", "notifications.ts", "ai-draft.ts", "recipe-form.ts"];
mkdirSync("src/shared", { recursive: true });
for (const f of files) {
  copyFileSync(`../lib/${f}`, `src/shared/${f}`);
  console.log(`synced ${f}`);
}
