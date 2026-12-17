import { describe, expect, it } from "vitest";

import { formatMinutes, formatQuantity, timeAgo } from "@/lib/format";
import { parseIngredient } from "@/lib/parse-ingredient";
import { fromDraft, fromRecipe, toDraft, toPayload } from "@/lib/recipe-form";
import { safeNext } from "@/lib/safe-next";
import { generateUsernameBase } from "@/lib/usernames";
import { profileInput, recipeInput } from "@/lib/validation";

describe("parseIngredient", () => {
  it("splits amount, unit, name and note", () => {
    expect(parseIngredient("1 1/2 cups flour, sifted")).toEqual({ quantity: 1.5, unit: "cups", name: "flour", note: "sifted" });
  });
  it("handles unicode fractions and unit aliases", () => {
    expect(parseIngredient("½ teaspoon salt")).toEqual({ quantity: 0.5, unit: "tsp", name: "salt", note: null });
    expect(parseIngredient("2½ tbsp ghee")).toMatchObject({ quantity: 2.5, unit: "tbsp", name: "ghee" });
  });
  it("keeps lines without an amount intact", () => {
    expect(parseIngredient("salt to taste")).toEqual({ quantity: null, unit: null, name: "salt to taste", note: null });
  });
  it("doesn't treat a word after a number as a unit unless it is one", () => {
    expect(parseIngredient("3 eggs")).toEqual({ quantity: 3, unit: null, name: "eggs", note: null });
  });
});

describe("format", () => {
  it("formats quantities as kitchen fractions", () => {
    expect(formatQuantity(1.5)).toBe("1½");
    expect(formatQuantity(0.333)).toBe("⅓");
    expect(formatQuantity(2)).toBe("2");
    expect(formatQuantity(1.99)).toBe("2");
    expect(formatQuantity(1.37)).toBe("1⅓");
    expect(formatQuantity(1.42)).toBe("1.4");
  });
  it("formats minutes", () => {
    expect(formatMinutes(45)).toBe("45 min");
    expect(formatMinutes(90)).toBe("1 h 30 min");
    expect(formatMinutes(120)).toBe("2 h");
    expect(formatMinutes(0)).toBeNull();
  });
  it("formats relative time", () => {
    const now = Date.parse("2026-01-10T12:00:00Z");
    expect(timeAgo("2026-01-10T11:59:30Z", now)).toBe("just now");
    expect(timeAgo("2026-01-10T09:00:00Z", now)).toBe("3h");
  });
});

describe("security helpers", () => {
  it("only allows same-site redirects", () => {
    expect(safeNext("/saved")).toBe("/saved");
    expect(safeNext("//evil.com")).toBe("/");
    expect(safeNext("https://evil.com")).toBe("/");
    expect(safeNext("/\\evil.com")).toBe("/");
    expect(safeNext(undefined)).toBe("/");
  });
  it("rejects javascript: and data: links on profiles", () => {
    expect(profileInput.safeParse({ name: "A", website: "javascript:alert(1)" }).success).toBe(false);
    expect(profileInput.safeParse({ name: "A", website: "data:text/html,hi" }).success).toBe(false);
    expect(profileInput.safeParse({ name: "A", website: "https://example.com" }).success).toBe(true);
    expect(profileInput.parse({ name: "A", website: "" }).website).toBeNull();
  });
  it("builds safe usernames", () => {
    expect(generateUsernameBase("Sofía Ramírez")).toBe("sofia_ramirez");
    expect(generateUsernameBase("admin")).toBe("admin_cook");
    expect(generateUsernameBase("李")).toMatch(/^cook_/);
  });
});

describe("recipe validation", () => {
  const base = {
    title: "Toast",
    servings: 1,
    difficulty: "easy",
    tags: ["Quick", "quick"],
    ingredients: [],
    steps: [],
  };
  it("lets drafts be incomplete", () => {
    expect(recipeInput.safeParse({ ...base, status: "draft" }).success).toBe(true);
  });
  it("requires ingredients and steps to publish", () => {
    const r = recipeInput.safeParse({ ...base, status: "published" });
    expect(r.success).toBe(false);
    expect(r.error?.issues.map((i) => i.path[0])).toEqual(["ingredients", "steps"]);
  });
  it("normalises tags", () => {
    expect(recipeInput.parse({ ...base, status: "draft" }).tags).toEqual(["quick"]);
  });
});

describe("recipe form", () => {
  it("sends what was typed, without the empty rows", () => {
    const form = {
      ...fromRecipe(),
      title: "Lemon rice",
      cookMinutes: "20",
      servings: "",
      ingredients: [
        { key: "a", quantity: "1 1/2", unit: "cups", name: "rice", note: "" },
        { key: "b", quantity: "", unit: "", name: " ", note: "" },
      ],
      steps: [
        { key: "a", body: "Cook the rice.", timerMinutes: "12", imageUrl: null },
        { key: "b", body: "", timerMinutes: "", imageUrl: null },
      ],
    };
    const payload = toPayload(form, "published");
    expect(payload).toMatchObject({ cookMinutes: 20, prepMinutes: null, servings: 1, costPerServing: null });
    expect(payload.ingredients).toEqual([{ quantity: 1.5, unit: "cups", name: "rice", note: "" }]);
    expect(payload.steps).toEqual([{ body: "Cook the rice.", timerMinutes: 12, imageUrl: null }]);
    expect(recipeInput.safeParse(payload).success).toBe(true);
    expect(toPayload(fromDraft(toDraft(form), null), "published")).toEqual(payload);
  });
});
