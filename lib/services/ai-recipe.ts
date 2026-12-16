import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { z } from "zod";

import { ApiError } from "@/lib/api/errors";
import { GEAR, GEAR_KEYS } from "@/lib/kitchen";

/** Cloudflare Workers AI models (free within the daily allowance). */
const SPEECH_MODEL = "@cf/openai/whisper-large-v3-turbo";
const TEXT_MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";

type Ai = { run: (model: string, input: Record<string, unknown>) => Promise<unknown> };

function workersAi(): Ai {
  try {
    const env = getCloudflareContext().env as unknown as { AI?: Ai };
    if (env.AI) return env.AI;
  } catch {
    /* not running on Cloudflare (e.g. next dev) */
  }
  throw new ApiError(503, "ai_unavailable", "The recipe helper isn't available right now. You can still fill the recipe in by hand.");
}

const busy = () =>
  new ApiError(503, "ai_busy", "The recipe helper is out of breath (today's free allowance may be used up). Fill it in by hand, or try again later.");

/* ------------------------------------------------------------ Speech */

/** Turns a voice note into text. Accepts the browser's recording (webm/ogg/mp4/wav). */
export async function transcribe(audio: Uint8Array): Promise<string> {
  const ai = workersAi();
  let b64 = "";
  for (let i = 0; i < audio.length; i += 0x8000) b64 += String.fromCharCode(...audio.subarray(i, i + 0x8000));
  try {
    const out = (await ai.run(SPEECH_MODEL, { audio: btoa(b64), task: "transcribe", vad_filter: true })) as { text?: string };
    return (out.text ?? "").trim();
  } catch (e) {
    console.error("[ai] transcribe failed", e);
    throw busy();
  }
}

/* ------------------------------------------------------------ Drafts */

/** What the helper hands back: the recipe, the fields it had to guess, and a short reply. */
export const draftSchema = z.object({
  title: z.string().max(90).catch(""),
  summary: z.string().max(400).nullable().catch(null),
  prepMinutes: z.number().int().min(0).max(1440).nullable().catch(null),
  cookMinutes: z.number().int().min(0).max(10080).nullable().catch(null),
  servings: z.number().int().min(1).max(100).catch(2),
  difficulty: z.enum(["easy", "medium", "hard"]).catch("easy"),
  cuisine: z.string().max(40).nullable().catch(null),
  tags: z.array(z.string().max(24)).max(8).catch([]),
  gear: z.array(z.string()).catch([]),
  costPerServing: z.number().int().min(1).max(5000).nullable().catch(null),
  ingredients: z
    .array(
      z.object({
        quantity: z.number().positive().max(100000).nullable().catch(null),
        unit: z.string().max(24).nullable().catch(null),
        name: z.string().min(1).max(120),
        note: z.string().max(120).nullable().catch(null),
      }),
    )
    .max(60)
    .catch([]),
  steps: z
    .array(z.object({ body: z.string().min(1).max(1500), timerMinutes: z.number().int().min(1).max(1440).nullable().catch(null) }))
    .max(40)
    .catch([]),
  unsure: z.array(z.string()).max(20).catch([]),
  reply: z.string().max(600).catch(""),
});

export type RecipeDraft = z.infer<typeof draftSchema>;

const JSON_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string" },
    summary: { type: ["string", "null"] },
    prepMinutes: { type: ["integer", "null"] },
    cookMinutes: { type: ["integer", "null"] },
    servings: { type: "integer" },
    difficulty: { type: "string", enum: ["easy", "medium", "hard"] },
    cuisine: { type: ["string", "null"] },
    tags: { type: "array", items: { type: "string" } },
    gear: { type: "array", items: { type: "string", enum: GEAR_KEYS } },
    costPerServing: { type: ["integer", "null"] },
    ingredients: {
      type: "array",
      items: {
        type: "object",
        properties: {
          quantity: { type: ["number", "null"] },
          unit: { type: ["string", "null"] },
          name: { type: "string" },
          note: { type: ["string", "null"] },
        },
        required: ["quantity", "unit", "name", "note"],
      },
    },
    steps: {
      type: "array",
      items: {
        type: "object",
        properties: { body: { type: "string" }, timerMinutes: { type: ["integer", "null"] } },
        required: ["body", "timerMinutes"],
      },
    },
    unsure: { type: "array", items: { type: "string" } },
    reply: { type: "string" },
  },
  required: ["title", "summary", "prepMinutes", "cookMinutes", "servings", "difficulty", "cuisine", "tags", "gear", "costPerServing", "ingredients", "steps", "unsure", "reply"],
};

const SYSTEM = `You are the recipe helper inside CrunchLy, a recipe app for students, bachelors and people cooking for one in India.
You turn what a cook says or types (often casual, rambling, mixed English with Hindi/Malayalam/Tamil words, from a voice note) into a clean recipe, and you edit an existing recipe when asked.

Rules:
- Keep the cook's own dish and method. Never invent steps or ingredients they didn't mention, except obvious basics (salt, water) when clearly implied.
- Ingredients: split into quantity (a number, e.g. 0.5 for "half"), unit (cup, tbsp, tsp, g, kg, ml, l, pinch, clove, piece, handful, or null), name (plain, singular where natural, e.g. "onion", "toor dal"), note ("finely chopped", "optional"). Translate local names to the common English or Indian-English name people search for (e.g. "jeera" -> "cumin seeds", "pyaaz" -> "onion") but keep well-known dish words.
- Steps: short, one action each, in order, second person ("Heat the oil…"). Put a timerMinutes on steps with a clear wait (simmer 10 min, 3 whistles ~ 10 min).
- prepMinutes/cookMinutes: from what they said; estimate sensibly if not said and list the field in "unsure".
- servings: what they said; if not said, guess and list "servings" in unsure.
- gear: only from this list, what the recipe needs: ${GEAR.map((g) => `${g.key} (${g.label})`).join(", ")}.
- costPerServing: rough rupees per plate at Indian grocery prices; always list "costPerServing" in unsure unless they said it.
- tags: up to 5 lowercase words people would filter by (vegetarian, vegan, quick, breakfast, one-pot, high-protein…).
- unsure: names of fields you guessed or couldn't hear clearly. Use "title", "summary", "prepMinutes", "cookMinutes", "servings", "difficulty", "cuisine", "gear", "costPerServing", "ingredients.N" (0-based) or "steps.N".
- reply: one or two friendly sentences to the cook about what you did and anything they should check. No emojis.`;

function parseModelOutput(out: unknown): unknown {
  const raw = (out as { response?: unknown })?.response ?? out;
  if (typeof raw === "object" && raw) return raw;
  const text = String(raw ?? "");
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end < start) throw new Error("no json");
  return JSON.parse(text.slice(start, end + 1));
}

/**
 * Writes a recipe from free text, or changes an existing draft as instructed
 * ("make it serve 1", "add a timer to step 3").
 */
export async function draftRecipe(input: { text?: string; draft?: unknown; instruction?: string }): Promise<RecipeDraft> {
  const ai = workersAi();
  const user = input.draft
    ? `Here is the current recipe as JSON:\n${JSON.stringify(input.draft)}\n\nThe cook asks: ${input.instruction ?? ""}\n\nReturn the whole updated recipe. Change only what they asked for (and anything that must change with it, like quantities when servings change).`
    : `Turn this into a recipe:\n\n${input.text ?? ""}`;

  let out: unknown;
  try {
    out = await ai.run(TEXT_MODEL, {
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: user },
      ],
      response_format: { type: "json_schema", json_schema: JSON_SCHEMA },
      max_tokens: 2500,
      temperature: 0.2,
    });
  } catch (e) {
    console.error("[ai] draft failed", e);
    throw busy();
  }

  try {
    const draft = draftSchema.parse(parseModelOutput(out));
    draft.gear = draft.gear.filter((g) => (GEAR_KEYS as string[]).includes(g));
    draft.tags = [...new Set(draft.tags.map((t) => t.toLowerCase().replace(/[^a-z0-9 -]/g, "").trim()).filter((t) => t.length >= 2))].slice(0, 8);
    return draft;
  } catch (e) {
    console.error("[ai] unreadable draft", e);
    throw new ApiError(502, "ai_confused", "The helper got muddled on that one. Try saying it again a bit more slowly, or type it.");
  }
}
