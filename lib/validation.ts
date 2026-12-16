import { z } from "zod";

import { DIET_KEYS, GEAR_KEYS, type DietKey, type GearKey } from "./kitchen";
import { GROUP_KEYS, type NotificationGroup } from "./notifications";
import { PANTRY } from "./pantry";

const PANTRY_KEYS = PANTRY.map((p) => p.key) as [string, ...string[]];

/** Only http(s) links; blocks javascript:, data: and other schemes. */
export const safeUrl = z
  .string()
  .trim()
  .max(200)
  .refine((value) => {
    try {
      const url = new URL(value);
      return url.protocol === "https:" || url.protocol === "http:";
    } catch {
      return false;
    }
  }, "Enter a full link starting with https://");

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v.length ? v : null))
    .nullable()
    .optional();

export const ingredientInput = z.object({
  quantity: z.number().positive().max(100000).nullable().optional(),
  unit: optionalText(24),
  name: z.string().trim().min(1, "Name the ingredient").max(120),
  note: optionalText(120),
});

export const stepInput = z.object({
  body: z.string().trim().min(1, "Describe the step").max(1500),
  imageUrl: z.string().url().nullable().optional(),
  timerMinutes: z.number().int().min(1).max(24 * 60).nullable().optional(),
});

export const recipeInput = z
  .object({
    title: z.string().trim().min(3, "Give it a title").max(90),
    summary: optionalText(400),
    coverUrl: z.string().url().nullable().optional(),
    prepMinutes: z.number().int().min(0).max(24 * 60).nullable().optional(),
    cookMinutes: z.number().int().min(0).max(7 * 24 * 60).nullable().optional(),
    servings: z.number().int().min(1).max(100),
    difficulty: z.enum(["easy", "medium", "hard"]),
    cuisine: optionalText(40),
    tags: z
      .array(z.string().trim().toLowerCase().min(2).max(24).regex(/^[a-z0-9 -]+$/))
      .max(8)
      .transform((tags) => [...new Set(tags)]),
    gear: z
      .array(z.enum(GEAR_KEYS as [GearKey, ...GearKey[]]))
      .max(10)
      .default([])
      .transform((g) => [...new Set(g)]),
    costPerServing: z.number().int().min(1).max(5000).nullable().optional(),
    ingredients: z.array(ingredientInput).max(60),
    steps: z.array(stepInput).max(40),
    status: z.enum(["draft", "published"]),
  })
  .superRefine((data, ctx) => {
    if (data.status !== "published") return;
    if (data.ingredients.length === 0)
      ctx.addIssue({ code: "custom", path: ["ingredients"], message: "Add at least one ingredient" });
    if (data.steps.length === 0)
      ctx.addIssue({ code: "custom", path: ["steps"], message: "Add at least one step" });
  });

export type RecipeInput = Omit<z.infer<typeof recipeInput>, "gear"> & { gear?: GearKey[] };

export const commentInput = z
  .object({
    body: z.string().trim().max(1000),
    parentId: z.string().uuid().nullable().optional(),
    /** "I made this": also logs a cook, and can carry a photo. */
    made: z.boolean().optional(),
    photoUrl: z.string().url().nullable().optional(),
  })
  .refine((c) => c.body || (c.made && c.photoUrl), { path: ["body"], message: "Write something" })
  .refine((c) => c.made || !c.photoUrl, { path: ["photoUrl"], message: "Photos go on “I made this” notes" })
  .refine((c) => !(c.made && c.parentId), { path: ["made"], message: "A reply can't be an “I made this” note" });

export const profileInput = z.object({
  name: z.string().trim().min(1).max(50),
  bio: optionalText(300),
  location: optionalText(60),
  website: safeUrl.nullable().optional().or(z.literal("").transform(() => null)),
  image: z.string().url().nullable().optional(),
});

export const reportInput = z.object({
  targetType: z.enum(["recipe", "comment", "user", "question", "answer", "conversation"]),
  targetId: z.string().min(1).max(64),
  reason: z.string().trim().min(3).max(500),
});

const ref = z.string().min(1).max(64).nullish();

export const messageInput = z
  .object({
    body: z.string().trim().max(2000, "Keep it under 2,000 characters.").nullish(),
    photoUrl: z.url().nullish(),
    recipeId: ref,
    questionId: ref,
    commentId: ref,
    replyToId: ref,
  })
  .refine((m) => m.body || m.photoUrl || m.recipeId || m.questionId || m.commentId, { message: "Write something first.", path: ["body"] });

export const chatQuery = z.object({ since: z.iso.datetime().optional(), before: z.string().max(200).optional() });

export const cursorQuery = z.object({
  cursor: z.string().max(200).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const notificationQuery = cursorQuery.extend({ group: z.enum(GROUP_KEYS as [NotificationGroup, ...NotificationGroup[]]).optional() });

export const kitchenInput = z.object({
  gear: z
    .array(z.enum(GEAR_KEYS as [GearKey, ...GearKey[]]))
    .max(10)
    .transform((g) => [...new Set(g)]),
  diet: z.enum(DIET_KEYS as [DietKey, ...DietKey[]]),
  onboarded: z.boolean().optional(),
});

export const fridgeInput = z.object({
  items: z.array(z.enum(PANTRY_KEYS)).max(80).transform((i) => [...new Set(i)]),
});

export const tonightQuery = z.object({
  minutes: z.enum(["15", "30", "60", "any"]).default("any"),
  effort: z.enum(["lazy", "some", "any"]).default("any"),
  budget: z.enum(["50", "100", "any"]).default("any"),
  shuffle: z.coerce.number().int().min(0).max(1000).default(0),
});

export const collectionInput = z.object({ name: z.string().trim().min(1, "Name it").max(40) });

export const questionInput = z.object({
  title: z.string().trim().min(8, "Ask it in a few more words").max(140),
  body: optionalText(2000),
  photoUrl: z.string().url().nullable().optional(),
  recipeId: z.string().uuid().nullable().optional(),
  tags: z
    .array(z.string().trim().toLowerCase().min(2).max(24).regex(/^[a-z0-9 -]+$/))
    .max(4)
    .default([])
    .transform((t) => [...new Set(t)]),
});

export const answerInput = z.object({
  body: z.string().trim().min(2, "Write an answer").max(2000),
  photoUrl: z.string().url().nullable().optional(),
});
