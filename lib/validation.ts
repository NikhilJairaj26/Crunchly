import { z } from "zod";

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

export type RecipeInput = z.infer<typeof recipeInput>;

export const commentInput = z.object({
  body: z.string().trim().min(1, "Write something").max(1000),
  parentId: z.string().uuid().nullable().optional(),
});

export const profileInput = z.object({
  name: z.string().trim().min(1).max(50),
  bio: optionalText(300),
  location: optionalText(60),
  website: safeUrl.nullable().optional().or(z.literal("").transform(() => null)),
  image: z.string().url().nullable().optional(),
});

export const reportInput = z.object({
  targetType: z.enum(["recipe", "comment", "user"]),
  targetId: z.string().min(1).max(64),
  reason: z.string().trim().min(3).max(500),
});

export const cursorQuery = z.object({
  cursor: z.string().max(200).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});
