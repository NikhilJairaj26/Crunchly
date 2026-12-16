import { readFileSync } from "node:fs";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { sql } from "drizzle-orm";

import { closeDb, db } from "@/lib/db";
import { user } from "@/lib/db/schema";
import { ApiError } from "@/lib/api/errors";
import { draftSchema } from "@/lib/services/ai-recipe";
import { addComment, deleteComment, listComments } from "@/lib/services/comments";
import { latestMade, listCooksBy, listMadeBy, logCook } from "@/lib/services/cook-log";
import { matchFridge, setFridge, getFridge } from "@/lib/services/fridge";
import { listNotifications } from "@/lib/services/notifications";
import { createRecipe, getRecipeBySlug, leftoverIdeas, listFeed, pickTonight } from "@/lib/services/recipes";
import { getKitchen, getProfile, updateKitchen } from "@/lib/services/users";
import { fitsDiet, fitsKitchen } from "@/lib/kitchen";
import { pantryKey, searchPantry } from "@/lib/pantry";
import { commentInput, type RecipeInput } from "@/lib/validation";

async function makeUser(username: string) {
  const id = crypto.randomUUID();
  await db.insert(user).values({ id, name: username, email: `${username}@test.local`, emailVerified: true, username });
  return id;
}

const recipe = (o: Partial<RecipeInput>): RecipeInput => ({
  title: "Recipe",
  summary: null,
  coverUrl: null,
  prepMinutes: 5,
  cookMinutes: 10,
  servings: 1,
  difficulty: "easy",
  cuisine: null,
  tags: [],
  gear: [],
  costPerServing: null,
  status: "published",
  ingredients: [],
  steps: [{ body: "Cook it.", timerMinutes: null, imageUrl: null }],
  ...o,
});

const ing = (name: string) => ({ quantity: 1, unit: null, name, note: null });

let cook: string, eater: string;

beforeAll(async () => {
  // One statement at a time, so this also runs on pglite.
  for (const s of ["drop schema if exists public cascade", "drop schema if exists drizzle cascade", "create schema public"]) await db.execute(sql.raw(s));
  const { migrate } = await import("drizzle-orm/postgres-js/migrator");
  await migrate(db, { migrationsFolder: "./drizzle" });
});

beforeEach(async () => {
  await db.execute(sql`truncate table "user" cascade`);
  [cook, eater] = await Promise.all([makeUser("cook"), makeUser("eater")]);
});

afterAll(() => closeDb());

describe("pantry", () => {
  it("recognises everyday ways of writing ingredients", () => {
    expect(pantryKey("2 large onions, finely sliced")).toBe("onion");
    expect(pantryKey("Kashmiri chilli powder")).toBe("chilli-powder");
    expect(pantryKey("green chillies")).toBe("green-chilli");
    expect(pantryKey("thick coconut milk")).toBe("coconut-milk");
    expect(pantryKey("grated coconut")).toBe("coconut");
    expect(pantryKey("jeera")).toBe("cumin");
    expect(pantryKey("unicorn tears")).toBeNull();
  });

  it("searches by alias and prefix", () => {
    expect(searchPantry("pan")[0].key).toBe("paneer");
    expect(searchPantry("dahi").map((p) => p.key)).toContain("curd");
  });

  it("checks kitchens and diets", () => {
    expect(fitsKitchen([], ["oven"])).toBe(true);
    expect(fitsKitchen(["stove"], ["oven"])).toBe(false);
    expect(fitsKitchen(["stove", "pan"], ["stove"])).toBe(true);
    expect(fitsDiet("vegetarian", ["egg", "rice"])).toBe(false);
    expect(fitsDiet("eggetarian", ["egg", "rice"])).toBe(true);
  });
});

describe("fridge", () => {
  it("ranks ready-to-cook recipes first and ignores staples and garnish", async () => {
    await createRecipe(cook, recipe({ title: "Egg fried rice", ingredients: [ing("rice"), ing("eggs"), ing("salt"), ing("spring onion")] }));
    await createRecipe(cook, recipe({ title: "Egg curry", ingredients: [ing("eggs"), ing("onion"), ing("tomato")] }));
    await createRecipe(cook, recipe({ title: "Paneer bhurji", ingredients: [ing("paneer"), ing("onion")] }));

    const out = await matchFridge(["rice", "egg", "onion"], { viewerId: eater, gear: [], diet: "any" });
    expect(out.map((m) => m.recipe.title)).toEqual(["Egg fried rice", "Egg curry", "Paneer bhurji"]);
    expect(out[0].missing).toEqual([]);
    expect(out[1].missing).toEqual(["tomato"]);
  });

  it("respects the cook's kitchen and diet", async () => {
    await createRecipe(cook, recipe({ title: "Baked eggs", gear: ["oven"], ingredients: [ing("eggs")] }));
    await createRecipe(cook, recipe({ title: "Boiled eggs", gear: ["stove"], ingredients: [ing("eggs")] }));
    const stoveOnly = await matchFridge(["egg"], { viewerId: eater, gear: ["stove"], diet: "any" });
    expect(stoveOnly.map((m) => m.recipe.title)).toEqual(["Boiled eggs"]);
    expect(await matchFridge(["egg"], { viewerId: eater, gear: [], diet: "vegetarian" })).toEqual([]);
  });

  it("saves a member's fridge", async () => {
    await setFridge(eater, ["egg", "rice"]);
    await setFridge(eater, ["rice", "onion"]);
    expect((await getFridge(eater)).sort()).toEqual(["onion", "rice"]);
  });
});

describe("feed filters", () => {
  it("filters by kitchen, diet and budget", async () => {
    await createRecipe(cook, recipe({ title: "Cake", gear: ["oven"], costPerServing: 40, ingredients: [ing("maida"), ing("eggs")] }));
    await createRecipe(cook, recipe({ title: "Dal", gear: ["pressure-cooker"], costPerServing: 20, ingredients: [ing("toor dal")] }));
    await createRecipe(cook, recipe({ title: "Chicken curry", gear: ["stove"], costPerServing: 90, ingredients: [ing("chicken")] }));
    const titles = async (filters: Parameters<typeof listFeed>[0]["filters"]) =>
      (await listFeed({ viewerId: eater, tab: "explore", limit: 10, filters })).items.map((r) => r.title).sort();
    expect(await titles({ gear: ["stove", "pressure-cooker"] })).toEqual(["Chicken curry", "Dal"]);
    expect(await titles({ diet: "vegetarian" })).toEqual(["Dal"]);
    expect(await titles({ maxCost: 50 })).toEqual(["Cake", "Dal"]);
  });

  it("picks three for tonight within the answers", async () => {
    for (const [t, min] of [["A", 10], ["B", 12], ["C", 14], ["D", 90]] as const)
      await createRecipe(cook, recipe({ title: t, prepMinutes: 0, cookMinutes: min, ingredients: [ing("rice")] }));
    const picks = await pickTonight({ minutes: 15, effort: "any", maxCost: null, gear: [], diet: "any", shuffle: 0 }, eater);
    expect(picks.map((p) => p.title).sort()).toEqual(["A", "B", "C"]);
  });
});

describe("use the rest", () => {
  it("suggests other recipes for half-used packs", async () => {
    const a = await createRecipe(cook, recipe({ title: "Palak paneer", ingredients: [ing("paneer"), ing("spinach"), ing("onion")] }));
    await createRecipe(cook, recipe({ title: "Paneer bhurji", ingredients: [ing("paneer")] }));
    await createRecipe(cook, recipe({ title: "Onion pakoda", ingredients: [ing("onion")] }));
    const detail = (await getRecipeBySlug(a.slug, eater))!;
    const groups = await leftoverIdeas(detail, eater);
    expect(groups).toHaveLength(1);
    expect(groups[0].item).toBe("paneer");
    expect(groups[0].recipes.map((r) => r.title)).toEqual(["Paneer bhurji"]);
  });
});

describe("I made this", () => {
  it("logs a cook, counts it, notifies the author and lets you undo it", async () => {
    const r = await createRecipe(cook, recipe({ title: "Maggi", ingredients: [ing("noodles")] }));
    const made = await logCook(eater, r.id, { note: "Added an egg." });
    expect((await getRecipeBySlug(r.slug, eater))!.madeCount).toBe(1);
    const n = await listNotifications({ viewerId: cook, limit: 10 });
    expect(n.items[0]).toMatchObject({ type: "made", excerpt: "Added an egg." });
    const profile = (await getProfile("eater", null))!;
    expect(profile.madeCount).toBe(1);
    expect(profile.cookedDays).toHaveLength(1);

    await expect(deleteComment(made.id, await makeUser("stranger"))).rejects.toSatisfy((e: unknown) => e instanceof ApiError && e.status === 403);
    await deleteComment(made.id, eater);
    expect(await listMadeBy(r.id)).toEqual({ cooks: [], total: 0 });
    expect(await getRecipeBySlug(r.slug, eater)).toMatchObject({ madeCount: 0, commentCount: 0 });
  });

  it("shares one list with ordinary notes, newest first, and takes replies", async () => {
    const r = await createRecipe(cook, recipe({ title: "Poha", ingredients: [ing("poha")] }));
    await addComment(r.id, eater, { body: "Is lemon needed?" });
    const made = await logCook(eater, r.id, { note: "Skipped the lemon." });
    await logCook(eater, r.id, { note: "Again!" });
    await addComment(r.id, cook, { body: "Good call.", parentId: made.id });

    const notes = await listComments(r.id, eater);
    expect(notes.map((c) => [c.body, c.made])).toEqual([["Again!", true], ["Skipped the lemon.", true], ["Is lemon needed?", false]]);
    expect(notes[1].replies.map((c) => c.body)).toEqual(["Good call."]);
    expect(await getRecipeBySlug(r.slug, eater)).toMatchObject({ madeCount: 2, commentCount: 4 });
    // Someone who cooked it twice is still one cook on the strip.
    expect(await listMadeBy(r.id)).toMatchObject({ cooks: [{ id: eater }], total: 1 });
  });

  it("lets the recipe's author hide a made-it note without undoing the cook", async () => {
    const r = await createRecipe(cook, recipe({ title: "Upma", ingredients: [ing("rava")] }));
    const made = await logCook(eater, r.id, { note: "Meh." });
    await deleteComment(made.id, cook);
    expect(await listComments(r.id, null)).toEqual([]);
    // The cook stays on their profile, but only they still see what they wrote.
    expect((await listCooksBy(eater, eater))[0].note).toBe("Meh.");
    expect((await listCooksBy(eater, cook))[0].note).toBeNull();
    expect(await latestMade()).toEqual([]);
    expect((await getRecipeBySlug(r.slug, eater))!.madeCount).toBe(1);
  });

  it("only takes photos on made-it notes, and needs words or a photo", () => {
    const photoUrl = "https://res.cloudinary.com/x/image/upload/a.jpg";
    const ok = (v: unknown) => commentInput.safeParse(v).success;
    expect(ok({ body: "", made: true, photoUrl })).toBe(true);
    expect(ok({ body: "Hi" })).toBe(true);
    expect(ok({ body: " ", made: true })).toBe(false);
    expect(ok({ body: "Hi", photoUrl })).toBe(false);
    expect(ok({ body: "Hi", made: true, parentId: crypto.randomUUID() })).toBe(false);
  });

  it("moves cook-log notes from before the merge into the notes", async () => {
    const r = await createRecipe(cook, recipe({ title: "Dosa", ingredients: [ing("rice")] }));
    const { id, cookLogId } = await logCook(eater, r.id, { note: "Crisp." });
    // Put things back to how they were before the migration, then run its data steps.
    await db.execute(sql`update notification set comment_id = null`);
    await db.execute(sql`delete from comment where id = ${id}`);
    await db.execute(sql`update recipe set comment_count = 0`);
    const steps = readFileSync("drizzle/0003_one_conversation.sql", "utf8").split("--> statement-breakpoint").slice(3);
    expect(steps).toHaveLength(3);
    for (const s of steps) await db.execute(sql.raw(s));

    const [note] = await listComments(r.id, eater);
    expect(note).toMatchObject({ body: "Crisp.", made: true, author: { id: eater } });
    expect((await getRecipeBySlug(r.slug, eater))!.commentCount).toBe(1);
    const n = (await db.execute(sql`select comment_id from notification where cook_log_id = ${cookLogId}`)) as unknown as { rows?: unknown[] } & unknown[];
    expect((n.rows ?? n)[0]).toEqual({ comment_id: note.id });
  });

  it("rejects photos from someone else's upload folder", async () => {
    const r = await createRecipe(cook, recipe({ title: "Toast", ingredients: [ing("bread")] }));
    await expect(logCook(eater, r.id, { photoUrl: "https://evil.example/x.jpg" })).rejects.toBeInstanceOf(ApiError);
  });
});

describe("kitchen settings", () => {
  it("saves gear, diet and onboarding", async () => {
    expect(await getKitchen(eater)).toEqual({ gear: [], diet: "any", onboarded: false });
    expect(await updateKitchen(eater, { gear: ["stove"], diet: "vegetarian", onboarded: true })).toEqual({ gear: ["stove"], diet: "vegetarian", onboarded: true });
  });
});

describe("AI drafts", () => {
  it("salvages a messy model answer instead of failing", () => {
    const d = draftSchema.parse({
      title: "Egg curry",
      servings: "two",
      difficulty: "simple",
      ingredients: [{ quantity: 2, unit: null, name: "eggs", note: null }],
      steps: [{ body: "Boil the eggs.", timerMinutes: 10 }],
      unsure: ["servings"],
    });
    expect(d.servings).toBe(2);
    expect(d.difficulty).toBe("easy");
    expect(d.gear).toEqual([]);
    expect(d.ingredients[0].name).toBe("eggs");
  });
});

describe("recipe box", () => {
  it("files recipes on private shelves and saves them on the way", async () => {
    const { createCollection, setInCollection, listCollections, collectionsForRecipe, removeFromAllCollections, deleteCollection } = await import("@/lib/services/collections");
    const r = await createRecipe(cook, recipe({ title: "Maggi", ingredients: [ing("noodles")] }));
    const shelf = await createCollection(eater, "Exam week");
    await setInCollection(eater, shelf.id, r.id, true);
    expect((await getRecipeBySlug(r.slug, eater))!.savedByMe).toBe(true);
    expect(await collectionsForRecipe(eater, r.id)).toEqual([shelf.id]);
    expect((await listCollections(eater))[0]).toMatchObject({ name: "Exam week", count: 1 });
    await expect(createCollection(eater, "Exam week")).rejects.toBeInstanceOf(ApiError);
    await expect(setInCollection(cook, shelf.id, r.id, true)).rejects.toBeInstanceOf(ApiError);
    await removeFromAllCollections(eater, r.id);
    expect(await collectionsForRecipe(eater, r.id)).toEqual([]);
    await deleteCollection(eater, shelf.id);
    expect(await listCollections(eater)).toEqual([]);
  });
});

describe("kitchen help", () => {
  it("asks, answers, counts helpful votes and marks what worked", async () => {
    const { askQuestion, answerQuestion, setHelpful, markSolved, getQuestion, listQuestions, deleteAnswer } = await import("@/lib/services/help");
    const q = await askQuestion(eater, { title: "What can I use instead of oregano?", body: null, tags: ["substitutes"] });
    expect((await listQuestions({ viewerId: null, filter: "unanswered", limit: 10 })).items).toHaveLength(1);

    const a = await answerQuestion(cook, q.id, { body: "Ajwain, half as much." });
    expect((await listNotifications({ viewerId: eater, limit: 10 })).items[0]).toMatchObject({ type: "answer", question: { id: q.id } });

    await expect(setHelpful(cook, a.id, true)).rejects.toBeInstanceOf(ApiError);
    await setHelpful(eater, a.id, true);
    await setHelpful(eater, a.id, true);
    await expect(markSolved(cook, q.id, a.id)).rejects.toBeInstanceOf(ApiError);
    await markSolved(eater, q.id, a.id);

    const detail = (await getQuestion(q.id, eater))!;
    expect(detail.solved).toBe(true);
    expect(detail.answers[0]).toMatchObject({ helpfulCount: 1, helpedByMe: true, isSolution: true });
    expect((await listQuestions({ viewerId: null, filter: "solved", limit: 10 })).items).toHaveLength(1);
    expect((await listQuestions({ viewerId: null, tag: "substitutes", limit: 10 })).items).toHaveLength(1);

    await deleteAnswer(cook, a.id);
    const after = (await getQuestion(q.id, eater))!;
    expect(after).toMatchObject({ answerCount: 0, solved: false });
  });
});
