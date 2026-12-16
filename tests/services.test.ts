import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eq, sql } from "drizzle-orm";

import { closeDb, db } from "@/lib/db";
import { notification, recipe, user } from "@/lib/db/schema";
import { ApiError } from "@/lib/api/errors";
import { addComment, deleteComment, listComments } from "@/lib/services/comments";
import { listNotifications, unreadCount } from "@/lib/services/notifications";
import {
  createRecipe,
  getRecipeBySlug,
  listFeed,
  listSaved,
  searchRecipes,
  setLike,
  setSave,
  updateRecipe,
} from "@/lib/services/recipes";
import { getProfile, setBlock, setFollow, updateProfile } from "@/lib/services/users";
import type { RecipeInput } from "@/lib/validation";

async function makeUser(username: string) {
  const id = crypto.randomUUID();
  await db.insert(user).values({ id, name: username, email: `${username}@test.local`, emailVerified: true, username });
  return id;
}

const sample = (overrides: Partial<RecipeInput> = {}): RecipeInput => ({
  title: "Coconut dal",
  summary: "Weeknight dal with coconut milk.",
  coverUrl: null,
  prepMinutes: 5,
  cookMinutes: 25,
  servings: 4,
  difficulty: "easy",
  cuisine: "Kerala",
  tags: ["vegan"],
  status: "published",
  ingredients: [{ quantity: 1, unit: "cup", name: "red lentils", note: null }],
  steps: [{ body: "Simmer everything.", timerMinutes: 20, imageUrl: null }],
  ...overrides,
});

async function expectApiError(p: Promise<unknown>, status: number) {
  await expect(p).rejects.toSatisfy((e: unknown) => e instanceof ApiError && e.status === status);
}

let alice: string, bob: string, carol: string;

beforeAll(async () => {
  // Fresh schema for every run.
  // One statement at a time, so this also runs on pglite.
  for (const s of ["drop schema if exists public cascade", "drop schema if exists drizzle cascade", "create schema public"]) await db.execute(sql.raw(s));
  const { migrate } = await import("drizzle-orm/postgres-js/migrator");
  await migrate(db, { migrationsFolder: "./drizzle" });
});

beforeEach(async () => {
  await db.execute(sql`truncate table "user" cascade`);
  [alice, bob, carol] = await Promise.all([makeUser("alice"), makeUser("bob"), makeUser("carol")]);
});

afterAll(async () => {
  await closeDb();
});

describe("recipes", () => {
  it("creates a recipe with ordered ingredients and steps", async () => {
    const { slug } = await createRecipe(alice, sample({ steps: [{ body: "One" }, { body: "Two" }] }));
    const r = await getRecipeBySlug(slug, null);
    expect(r?.steps.map((s) => s.body)).toEqual(["One", "Two"]);
    expect(r?.ingredients[0].name).toBe("red lentils");
    expect(r?.totalMinutes).toBe(30);
  });

  it("hides drafts from everyone but the author", async () => {
    const { slug } = await createRecipe(alice, sample({ status: "draft" }));
    expect(await getRecipeBySlug(slug, bob)).toBeNull();
    expect(await getRecipeBySlug(slug, null)).toBeNull();
    expect((await getRecipeBySlug(slug, alice))?.isOwner).toBe(true);
    expect((await listFeed({ viewerId: null, tab: "explore", limit: 10 })).items).toHaveLength(0);
  });

  it("only lets the author edit", async () => {
    const { id } = await createRecipe(alice, sample());
    await expectApiError(updateRecipe(id, bob, sample({ title: "Hijacked" })), 403);
  });

  it("rejects images that weren't uploaded by the author", async () => {
    await expectApiError(createRecipe(alice, sample({ coverUrl: "https://evil.example/x.jpg" })), 400);
    await expectApiError(
      createRecipe(alice, sample({ coverUrl: `https://res.cloudinary.com/testcloud/image/upload/v1/crunchly/u/${bob}/cover/x.jpg` })),
      400,
    );
    const ok = await createRecipe(
      alice,
      sample({ coverUrl: `https://res.cloudinary.com/testcloud/image/upload/v1/crunchly/u/${alice}/cover/x.jpg` }),
    );
    expect(ok.slug).toBeTruthy();
  });

  it("paginates the feed with a stable cursor", async () => {
    for (let i = 0; i < 5; i++) await createRecipe(alice, sample({ title: `Dish ${i}` }));
    const first = await listFeed({ viewerId: null, tab: "explore", limit: 2 });
    const second = await listFeed({ viewerId: null, tab: "explore", limit: 2, cursor: first.nextCursor! });
    const third = await listFeed({ viewerId: null, tab: "explore", limit: 2, cursor: second.nextCursor! });
    const ids = [...first.items, ...second.items, ...third.items].map((r) => r.id);
    expect(new Set(ids).size).toBe(5);
    expect(third.nextCursor).toBeNull();
  });

  it("searches titles, tags and ingredients", async () => {
    await createRecipe(alice, sample({ title: "Lemon rice" }));
    expect(await searchRecipes({ q: "lemon", viewerId: null, limit: 10 })).toHaveLength(1);
    expect(await searchRecipes({ q: "lentil", viewerId: null, limit: 10 })).toHaveLength(1);
    expect(await searchRecipes({ q: "vegan", viewerId: null, limit: 10 })).toHaveLength(1);
    expect(await searchRecipes({ q: "100%", viewerId: null, limit: 10 })).toHaveLength(0);
  });
});

describe("likes and saves", () => {
  it("is idempotent and keeps counters right", async () => {
    const { id } = await createRecipe(alice, sample());
    await setLike(id, bob, true);
    await setLike(id, bob, true);
    expect((await setLike(id, carol, true)).likeCount).toBe(2);
    expect((await setLike(id, bob, false)).likeCount).toBe(1);
    expect((await setLike(id, bob, false)).likeCount).toBe(1);
  });

  it("notifies the author once, however often someone re-likes", async () => {
    const { id } = await createRecipe(alice, sample());
    for (let i = 0; i < 3; i++) {
      await setLike(id, bob, true);
      await setLike(id, bob, false);
    }
    const rows = await db.select().from(notification).where(eq(notification.userId, alice));
    expect(rows).toHaveLength(1);
  });

  it("doesn't notify you about your own likes", async () => {
    const { id } = await createRecipe(alice, sample());
    await setLike(id, alice, true);
    expect(await unreadCount(alice)).toBe(0);
  });

  it("lists saved recipes for the saver only", async () => {
    const { id } = await createRecipe(alice, sample());
    await setSave(id, bob, true);
    expect((await listSaved({ viewerId: bob, limit: 10 })).items[0].savedByMe).toBe(true);
    expect((await listSaved({ viewerId: carol, limit: 10 })).items).toHaveLength(0);
    const [row] = await db.select({ n: recipe.saveCount }).from(recipe).where(eq(recipe.id, id));
    expect(row.n).toBe(1);
  });
});

describe("comments", () => {
  it("threads replies and notifies author and parent", async () => {
    const { id } = await createRecipe(alice, sample());
    const parent = await addComment(id, bob, { body: "Lovely" });
    await addComment(id, carol, { body: "Agreed", parentId: parent.id });
    const list = await listComments(id, null);
    expect(list).toHaveLength(1);
    expect(list[0].replies[0].body).toBe("Agreed");
    expect(await unreadCount(alice)).toBe(2);
    expect(await unreadCount(bob)).toBe(1);
  });

  it("lets the commenter or the recipe author delete, nobody else", async () => {
    const { id } = await createRecipe(alice, sample());
    const c = await addComment(id, bob, { body: "Hmm" });
    await expectApiError(deleteComment(c.id, carol), 403);
    await deleteComment(c.id, alice);
    expect(await listComments(id, null)).toHaveLength(0);
  });

  it("rejects replies to a comment on another recipe", async () => {
    const a = await createRecipe(alice, sample());
    const b = await createRecipe(alice, sample({ title: "Other" }));
    const c = await addComment(a.id, bob, { body: "Hi" });
    await expectApiError(addComment(b.id, bob, { body: "x", parentId: c.id }), 400);
  });
});

describe("follows and blocks", () => {
  it("builds the following feed", async () => {
    await createRecipe(alice, sample({ title: "From Alice" }));
    await createRecipe(carol, sample({ title: "From Carol" }));
    await setFollow("alice", bob, true);
    const feed = await listFeed({ viewerId: bob, tab: "following", limit: 10 });
    expect(feed.items.map((r) => r.title)).toEqual(["From Alice"]);
  });

  it("can't follow yourself", async () => {
    await expectApiError(setFollow("alice", alice, true), 400);
  });

  it("blocking hides each side from the other and removes follows", async () => {
    const { slug } = await createRecipe(alice, sample());
    await setFollow("bob", alice, true);
    await setBlock("bob", alice, true);

    expect(await getProfile("alice", bob)).toBeNull();
    expect(await getRecipeBySlug(slug, bob)).toBeNull();
    expect((await listFeed({ viewerId: bob, tab: "explore", limit: 10 })).items).toHaveLength(0);
    expect((await getProfile("bob", alice))?.isFollowing).toBe(false);
    await expectApiError(setFollow("alice", bob, true), 404);
  });

  it("orders notifications newest first", async () => {
    await setFollow("alice", bob, true);
    await setFollow("alice", carol, true);
    const page = await listNotifications({ viewerId: alice, limit: 10 });
    expect(page.items.map((n) => n.actor.username)).toEqual(["carol", "bob"]);
  });
});

describe("profiles", () => {
  it("refuses avatars from outside the user's upload folder", async () => {
    await expectApiError(updateProfile(alice, { name: "Alice", image: "https://evil.example/a.png" }), 400);
  });
});
