import { readFileSync } from "node:fs";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { sql } from "drizzle-orm";

import { closeDb, db } from "@/lib/db";
import { account, session, user } from "@/lib/db/schema";
import { ApiError } from "@/lib/api/errors";
import { act, adminUser, auditEntries, backup, findContent, isAdmin, openReportCount, reportQueue, stats } from "@/lib/services/admin";
import { draftSchema } from "@/lib/services/ai-recipe";
import { addComment, deleteComment, listComments } from "@/lib/services/comments";
import { latestMade, listCooksBy, listMadeBy, logCook } from "@/lib/services/cook-log";
import { matchFridge, setFridge, getFridge } from "@/lib/services/fridge";
import { answersBy, answerQuestion, askQuestion, listQuestions, markSolved, setStuck } from "@/lib/services/help";
import { deleteMessage, getChat, listChats, muteChat, peopleToSendTo, readChat, sendMessage, tasteMessage, unreadChats } from "@/lib/services/messages";
import { listNotifications, markRead, unreadCount } from "@/lib/services/notifications";
import { createRecipe, featuredRecipe, getRecipeBySlug, leftoverIdeas, listFeed, pickTonight, setLike, setSave, timeFilter, updateRecipe } from "@/lib/services/recipes";
import { getSettings, saveSettings } from "@/lib/services/settings";
import { createReport, getKitchen, getProfile, setBlock, setFollow, updateKitchen } from "@/lib/services/users";
import { fitsDiet, fitsKitchen } from "@/lib/kitchen";
import { COVERS, dishColour } from "@/lib/covers";
import { bigTime } from "@/lib/format";
import { stackNotifications, whatHappened, whoDid } from "@/lib/notifications";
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
    expect(await latestMade(null)).toEqual([]);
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

describe("notifications", () => {
  it("tells the cook about saves once, and combines similar ones", async () => {
    const third = await makeUser("third");
    const { id, slug } = await createRecipe(cook, recipe({ title: "Moong dal" }));
    for (const who of [eater, third]) {
      await setSave(id, who, true);
      await setLike(id, who, true);
    }
    // Taking it off and putting it back doesn't nag.
    await setSave(id, eater, false);
    await setSave(id, eater, true);
    await setFollow("cook", eater, true);

    const { items } = await listNotifications({ viewerId: cook, limit: 20 });
    expect(items).toHaveLength(5);
    const [today] = stackNotifications(items);
    expect(today.label).toBe("Today");
    const tasted = today.stacks.find((s) => s.type === "like")!;
    expect(tasted.ids).toHaveLength(2);
    expect(whoDid(tasted.actors)).toBe("third and eater");
    expect(whatHappened(tasted)).toEqual({ verb: "tasted your", target: "Moong dal" });
    expect(tasted.latest.recipe?.slug).toBe(slug);

    expect((await listNotifications({ viewerId: cook, group: "people", limit: 20 })).items.map((n) => n.type)).toEqual(["follow"]);
    expect(await unreadCount(cook)).toBe(5);
    await markRead(cook, tasted.ids);
    expect(await unreadCount(cook)).toBe(3);

    // Someone you block drops out of the list and the count.
    await setBlock("third", cook, true);
    expect(await unreadCount(cook)).toBe(2);
  });

  it("splits by day", () => {
    const now = Date.parse("2026-01-10T12:00:00Z");
    const n = (createdAt: string) => ({ id: createdAt, type: "follow" as const, read: true, createdAt, actor: { id: createdAt, username: "a", name: "A B", image: null }, recipe: null, excerpt: null, photoUrl: null, question: null });
    const s = stackNotifications([n("2026-01-10T01:00:00Z"), n("2026-01-09T10:00:00Z"), n("2026-01-01T10:00:00Z")], now);
    expect(s.map((x) => x.label)).toEqual(["Today", "This week", "Earlier"]);
  });
});

describe("stuck on this too", () => {
  it("counts each cook once, and never the asker", async () => {
    const { id } = await askQuestion(cook, { title: "Why is my dal watery?", tags: [] });
    await setStuck(eater, id, true);
    expect(await setStuck(eater, id, true)).toEqual({ stuck: true, stuckCount: 1 });
    await expect(setStuck(cook, id, true)).rejects.toThrow(ApiError);
    const [q] = (await listQuestions({ viewerId: eater, limit: 5 })).items;
    expect(q).toMatchObject({ stuckCount: 1, stuckByMe: true, solution: null });
    expect((await listQuestions({ viewerId: null, limit: 5 })).items[0].stuckByMe).toBe(false);

    const { id: answerId } = await answerQuestion(eater, id, { body: "Lid off at the end." });
    await markSolved(cook, id, answerId);
    expect((await listQuestions({ viewerId: null, limit: 5 })).items[0].solution).toEqual({ body: "Lid off at the end.", by: "eater" });
    expect(await setStuck(eater, id, false)).toEqual({ stuck: false, stuckCount: 0 });
  });
});

describe("the packets", () => {
  it("takes a dish's colour from its name", () => {
    expect(dishColour("Palak paneer, the quick version", "x")).toBe(COVERS.leaf);
    expect(dishColour("Lemon rice with peanuts", "x")).toBe(COVERS.haldi);
    expect(dishColour("Something else", "abc")).toBe(dishColour("Anything", "abc"));
  });

  it("says long times in hours", () => {
    expect(bigTime(45)).toEqual({ n: "45", unit: "minutes" });
    expect(bigTime(150)).toEqual({ n: "2½", unit: "hours" });
  });

  it("filters slow and quick cooking", async () => {
    await createRecipe(cook, recipe({ title: "Quick eggs", prepMinutes: 2, cookMinutes: 5 }));
    await createRecipe(cook, recipe({ title: "Slow biryani", prepMinutes: 30, cookMinutes: 60 }));
    const titles = async (t: string) => (await listFeed({ viewerId: null, tab: "explore", limit: 9, filters: timeFilter(t) })).items.map((r) => r.title);
    expect(await titles("15")).toEqual(["Quick eggs"]);
    expect(await titles("slow")).toEqual(["Slow biryani"]);
  });
});

describe("profile", () => {
  it("counts help only when it worked for someone else", async () => {
    const { id } = await askQuestion(cook, { title: "Rice keeps sticking, help?", tags: [] });
    const { id: own } = await answerQuestion(cook, id, { body: "Worked it out myself." });
    await markSolved(cook, id, own);
    expect((await getProfile("cook", null))?.helpedCount).toBe(0);
    const { id: theirs } = await answerQuestion(eater, id, { body: "Rest it ten minutes." });
    await markSolved(cook, id, theirs);
    expect((await getProfile("eater", null))?.helpedCount).toBe(1);
    expect(await answersBy(eater, null)).toMatchObject([{ isSolution: true, question: { id, askedBy: "cook" } }]);
    expect((await listQuestions({ viewerId: null, authorId: eater, limit: 5 })).items).toHaveLength(0);
    await setBlock("cook", eater, true);
    expect(await answersBy(eater, eater)).toHaveLength(0);
  });
});

describe("messages", () => {
  const bell = async (id: string) => (await listNotifications({ viewerId: id, group: "messages", limit: 10 })).items;

  it("waits in Requests until the other cook answers, without ringing the bell", async () => {
    await sendMessage(eater, "cook", { body: "Hello" });
    expect(await listChats(cook)).toMatchObject([{ request: true, unread: 1, last: { text: "Hello", mine: false } }]);
    expect(await bell(cook)).toHaveLength(0);
    await readChat(cook, "eater");
    expect(await getChat(eater, "cook")).toMatchObject({ waiting: true, seenAt: null });

    await sendMessage(cook, "eater", { body: "Hi!" });
    expect((await listChats(cook))[0].request).toBe(false);
    const chat = await getChat(eater, "cook");
    expect(chat.waiting).toBe(false);
    expect(chat.seenAt).not.toBeNull();
    expect(await bell(eater)).toHaveLength(1);
  });

  it("goes straight through to someone who follows you, as one line in the bell", async () => {
    await setFollow("eater", cook, true);
    await sendMessage(eater, "cook", { body: "One" });
    await sendMessage(eater, "cook", { body: "Two" });
    expect((await listChats(cook))[0]).toMatchObject({ request: false, unread: 2 });
    expect(await bell(cook)).toHaveLength(1);
    expect(await unreadChats(cook)).toBe(1);
    await readChat(cook, "eater");
    expect(await unreadChats(cook)).toBe(0);
    expect((await bell(cook))[0].read).toBe(true);
    await muteChat(cook, "eater", true);
    await sendMessage(eater, "cook", { body: "Three" });
    expect(await unreadChats(cook)).toBe(0);
    expect((await bell(cook))[0].read).toBe(true);
  });

  it("stops both ways when either cook blocks the other", async () => {
    await sendMessage(eater, "cook", { body: "Hello" });
    const { messages } = await getChat(cook, "eater");
    await setBlock("eater", cook, true);
    await expect(sendMessage(eater, "cook", { body: "Hey" })).rejects.toThrow(ApiError);
    await expect(sendMessage(cook, "eater", { body: "Hey" })).rejects.toThrow(ApiError);
    await expect(tasteMessage(cook, messages[0].id, true)).rejects.toThrow(ApiError);
    expect(await listChats(eater)).toHaveLength(0);
    expect(await unreadChats(cook)).toBe(0);
    expect(await peopleToSendTo(eater)).toHaveLength(0);
  });

  it("shares a recipe, quotes, tastes and deletes, and only tells members", async () => {
    const { id: recipeId } = await createRecipe(cook, recipe({ title: "Dal", prepMinutes: 5, cookMinutes: 20 }));
    const draft = await createRecipe(cook, recipe({ title: "Secret", status: "draft" }));
    await expect(sendMessage(cook, "eater", { recipeId: draft.id })).rejects.toThrow(ApiError);
    const { id } = await sendMessage(cook, "eater", { recipeId });
    const { id: reply } = await sendMessage(eater, "cook", { body: "Nice", replyToId: id });
    await expect(tasteMessage(cook, id, true)).rejects.toThrow(ApiError);
    await tasteMessage(eater, id, true);
    const before = await getChat(eater, "cook");
    expect(before.messages[0]).toMatchObject({ mine: false, tasted: true, recipe: { title: "Dal", totalMinutes: 25 } });
    expect(before.messages[1]).toMatchObject({ mine: true, replyTo: { id, mine: false } });

    await expect(deleteMessage(cook, reply)).rejects.toThrow(ApiError);
    await deleteMessage(eater, reply);
    const changed = await getChat(cook, "eater", { since: before.now });
    expect(changed.messages.find((m) => m.id === reply)).toMatchObject({ deleted: true, body: null });

    const stranger = await makeUser("stranger");
    expect((await getChat(stranger, "cook")).messages).toHaveLength(0);
    await expect(tasteMessage(stranger, id, true)).rejects.toThrow(ApiError);
    await expect(deleteMessage(stranger, id)).rejects.toThrow(ApiError);
    await expect(createReport(stranger, { targetType: "conversation", targetId: before.id!, reason: "nosy" })).rejects.toThrow(ApiError);
    await createReport(eater, { targetType: "conversation", targetId: before.id!, reason: "rude" });
  });

  it("pages back through a long chat", async () => {
    for (let i = 0; i < 45; i++) await sendMessage(eater, "cook", { body: `n${i}` });
    const latest = await getChat(cook, "eater");
    expect(latest.messages).toHaveLength(40);
    expect(latest.messages.at(-1)?.body).toBe("n44");
    const older = await getChat(cook, "eater", { before: latest.earlier! });
    expect(older.messages.map((m) => m.body)).toEqual(["n0", "n1", "n2", "n3", "n4"]);
    expect(older.earlier).toBeNull();
  });
});

describe("admin", () => {
  let boss: string;
  beforeEach(async () => {
    await db.execute(sql`truncate table site_settings`);
    boss = await makeUser("boss");
    await db.update(user).set({ role: "admin" }).where(sql`id = ${boss}`);
  });
  const on = (type: "recipe" | "comment" | "question" | "answer" | "user" | "conversation", id: string) => ({ type, id });

  it("is only for admins who aren't banned", async () => {
    expect(await isAdmin(boss)).toBe(true);
    expect(await isAdmin(cook)).toBe(false);
    await db.update(user).set({ bannedAt: new Date() }).where(sql`id = ${boss}`);
    expect(await isAdmin(boss)).toBe(false);
  });

  it("hides a recipe, keeps it hidden whatever its owner does, and brings it back", async () => {
    const { id, slug } = await createRecipe(cook, recipe({ title: "Dal" }));
    await createReport(eater, { targetType: "recipe", targetId: id, reason: "copied" });
    await createReport(boss, { targetType: "recipe", targetId: id, reason: "stolen photo" });
    expect(await openReportCount()).toBe(1);
    expect((await reportQueue())[0]).toMatchObject({ item: { title: "Dal" }, reasons: [{ reason: "stolen photo" }, { reason: "copied" }] });

    await act(boss, { action: "hide", target: on("recipe", id) });
    expect(await openReportCount()).toBe(0);
    expect(await getRecipeBySlug(slug, eater)).toBeNull();
    await updateRecipe(id, cook, recipe({ title: "Dal again" }));
    expect((await getRecipeBySlug(slug, cook))?.status).toBe("hidden");
    expect((await listFeed({ viewerId: null, tab: "explore", limit: 5 })).items).toHaveLength(0);
    await expect(act(boss, { action: "feature", target: on("recipe", id) })).rejects.toThrow(ApiError);

    await act(boss, { action: "unhide", target: on("recipe", id) });
    await act(boss, { action: "feature", target: on("recipe", id) });
    expect((await featuredRecipe(null))?.title).toBe("Dal again");
    expect((await auditEntries()).map((a) => a.action)).toEqual(["feature", "unhide", "hide"]);
  });

  it("hides and returns notes, questions and answers with their counts", async () => {
    const { id: recipeId, slug } = await createRecipe(cook, recipe({}));
    const note = await addComment(recipeId, eater, { body: "Rude words" });
    await act(boss, { action: "hide", target: on("comment", note.id) });
    expect((await getRecipeBySlug(slug, null))?.commentCount).toBe(0);
    expect((await findContent("comment", { hiddenOnly: true }))[0].body).toBe("Rude words");
    await act(boss, { action: "unhide", target: on("comment", note.id) });
    expect((await getRecipeBySlug(slug, null))?.commentCount).toBe(1);

    const { id: q } = await askQuestion(cook, { title: "Is this mould or masala?", tags: [] });
    const { id: a } = await answerQuestion(eater, q, { body: "Masala, probably" });
    await act(boss, { action: "hide", target: on("answer", a) });
    expect((await listQuestions({ viewerId: null, limit: 5 })).items[0].answerCount).toBe(0);
    await act(boss, { action: "unhide", target: on("answer", a) });
    expect((await listQuestions({ viewerId: null, limit: 5 })).items[0].answerCount).toBe(1);
    await act(boss, { action: "delete", target: on("question", q) });
    expect(await findContent("question", {})).toHaveLength(0);
  });

  it("shows a reported chat, and bans from it", async () => {
    const { id: m } = await sendMessage(eater, "cook", { body: "Something horrid" });
    await deleteMessage(eater, m);
    const chat = await getChat(cook, "eater");
    await createReport(cook, { targetType: "conversation", targetId: chat.id!, reason: "horrid" });
    expect((await reportQueue())[0].chat).toMatchObject({ members: expect.arrayContaining([expect.objectContaining({ username: "eater" })]), messages: [{ body: "Something horrid", deleted: true }] });

    await db.insert(session).values({ id: "s", token: "t", userId: eater, expiresAt: new Date(Date.now() + 1e6) });
    await act(boss, { action: "ban", target: on("user", eater), about: on("conversation", chat.id!) });
    expect(await openReportCount()).toBe(0);
    expect(await db.select().from(session)).toHaveLength(0);
    expect((await adminUser("eater"))?.user.banned).toBe(true);
    await askQuestion(cook, { title: "How much salt is a pinch?", tags: [] });
    await createReport(eater, { targetType: "user", targetId: cook, reason: "grumpy" });
    expect((await adminUser("cook"))?.user).toMatchObject({ questions: 1, recipes: 0, reports: 1 });
  });

  it("protects admins from each other and themselves", async () => {
    await expect(act(boss, { action: "ban", target: on("user", boss) })).rejects.toThrow(ApiError);
    await expect(act(boss, { action: "remove_admin", target: on("user", boss) })).rejects.toThrow(ApiError);
    await act(boss, { action: "make_admin", target: on("user", cook) });
    await expect(act(boss, { action: "ban", target: on("user", cook) })).rejects.toThrow(ApiError);
    await expect(act(boss, { action: "delete", target: on("user", eater) })).rejects.toThrow(ApiError);
  });

  it("backs up everything except sign-in secrets", async () => {
    await db.insert(account).values({ id: "a", accountId: "a", providerId: "credential", userId: cook, password: "HASHED-SECRET" });
    await db.insert(session).values({ id: "s", token: "SESSION-SECRET", userId: cook, expiresAt: new Date() });
    let out = "";
    for await (const part of backup()) out += part;
    const { tables } = JSON.parse(out);
    expect(tables.user).toHaveLength(3);
    expect(Object.keys(tables)).toEqual(expect.arrayContaining(["recipe", "message", "audit_log", "site_settings"]));
    for (const secret of ["account", "session", "verification"]) expect(tables).not.toHaveProperty(secret);
    expect(out).not.toMatch(/HASHED-SECRET|SESSION-SECRET/);
  });

  it("counts the last 30 days and saves settings with a trace", async () => {
    const signups = (await stats()).find((s) => s.key === "signups")!;
    expect(signups).toMatchObject({ week: 3, month: 3 });
    expect(signups.days).toHaveLength(30);
    expect(await getSettings()).toMatchObject({ signupsOpen: true, notice: null });
    await saveSettings(boss, { notice: "Back soon", signupsOpen: false, aiEnabled: true, minAppVersion: "1.0.0" });
    expect(await getSettings()).toMatchObject({ signupsOpen: false, notice: "Back soon" });
    expect((await auditEntries())[0]).toMatchObject({ action: "settings", detail: "notice: Back soon, signupsOpen: false" });
  });
});
