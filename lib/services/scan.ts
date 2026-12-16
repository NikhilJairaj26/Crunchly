import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

import { ApiError } from "@/lib/api/errors";
import { pantryKey } from "@/lib/pantry";

/** Cloudflare Workers AI vision model. Free within the daily allowance. */
const MODEL = "@cf/meta/llama-3.2-11b-vision-instruct";

const PROMPT = [
  "This is a photo of someone's fridge, shelf or kitchen counter.",
  "List every food ingredient you can clearly see (vegetables, fruit, dairy, eggs, meat, fish, bread, rice, jars, sauces).",
  "Use short everyday names like: onion, tomato, eggs, milk, paneer, curd, spinach, lemon, bread, rice.",
  "Reply with a comma-separated list only. No sentences, no quantities.",
].join(" ");

type Ai = { run: (model: string, input: Record<string, unknown>) => Promise<{ response?: string }> };

function workersAi(): Ai | null {
  try {
    const env = getCloudflareContext().env as unknown as { AI?: Ai };
    return env.AI ?? null;
  } catch {
    return null;
  }
}

const unavailable = () =>
  new ApiError(503, "scan_unavailable", "Photo scanning isn't available right now. Type what you have instead.");

/** Reads ingredients off a photo and maps them to pantry keys. Unknown things are returned as text so the cook can see what was skipped. */
export async function scanFridgePhoto(image: Uint8Array): Promise<{ items: string[]; unknown: string[] }> {
  const ai = workersAi();
  if (!ai) throw unavailable();

  const run = () => ai.run(MODEL, { image: Array.from(image), prompt: PROMPT, max_tokens: 220, temperature: 0.1 });
  let result: { response?: string };
  try {
    result = await run();
  } catch (e) {
    // Meta's model needs a one-time licence acceptance on each Cloudflare account.
    if (String(e).toLowerCase().includes("agree")) {
      await ai.run(MODEL, { prompt: "agree" }).catch(() => {});
      result = await run().catch(() => {
        throw unavailable();
      });
    } else {
      console.error("[scan] workers ai failed", e);
      throw unavailable();
    }
  }

  const words = (result.response ?? "")
    .toLowerCase()
    .split(/[,\n;•*]+|\band\b/)
    .map((w) => w.replace(/^[\s\-\d.)]+/, "").trim())
    .filter((w) => w.length > 1 && w.length < 40);

  const items = new Set<string>();
  const unknown = new Set<string>();
  for (const w of words) {
    const key = pantryKey(w);
    if (key) items.add(key);
    else unknown.add(w);
  }
  return { items: [...items], unknown: [...unknown].slice(0, 8) };
}
