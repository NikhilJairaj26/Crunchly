/**
 * Walks through a running, seeded copy of the site in a real browser and saves screenshots to .data/site-check.
 * Used by .github/workflows/site-check.yml. It creates accounts and posts, so never point it at the live site.
 */
import { mkdirSync } from "node:fs";

import { chromium } from "playwright-core";

const BASE = process.env.BASE ?? "http://localhost:3000";
if (!/^http:\/\/localhost/.test(BASE)) throw new Error("Only run this against a copy on this computer.");
const OUT = ".data/site-check";
mkdirSync(OUT, { recursive: true });
const SIZES = { desktop: { width: 1280, height: 860 }, phone: { width: 360, height: 740 } };
const problems = [];
const browser = await chromium.launch({ channel: "chrome" });

async function open({ size = "desktop", theme = "light", email } = {}) {
  const context = await browser.newContext({ viewport: SIZES[size], reducedMotion: "reduce", hasTouch: size === "phone", isMobile: size === "phone" });
  await context.addInitScript((t) => localStorage.setItem("crunchly.theme", t), theme);
  if (email) {
    const res = await context.request.post(`${BASE}/api/auth/sign-in/email`, { data: { email, password: "crunchly-demo" }, headers: { origin: BASE } });
    if (!res.ok()) throw new Error(`Couldn't log in as ${email}: ${res.status()}`);
  }
  const page = await context.newPage();
  page.setDefaultTimeout(20_000);
  page.on("pageerror", (e) => problems.push(`${page.url()} crashed: ${e.message.slice(0, 300)}`));
  page.on("console", (m) => {
    if (["error", "warning"].includes(m.type()) && !/ERR_ABORTED|favicon|status of 404/.test(m.text())) problems.push(`${page.url()} ${m.type()}: ${m.text().slice(0, 300)}`);
  });
  return page;
}

/** A picture of the page, and a note if anything sticks out past the side of the screen. */
async function shot(page, name) {
  await page.waitForLoadState("load");
  await page.waitForTimeout(900);
  const over = await page.evaluate(() => document.documentElement.scrollWidth);
  const width = page.viewportSize().width;
  if (over > width + 1) problems.push(`${name} is ${over - width}px wider than the screen`);
  await page.screenshot({ path: `${OUT}/${name}.png` });
}
async function look(page, path, name, want = 200) {
  const res = await page.goto(BASE + path);
  if (res.status() !== want) problems.push(`${path} answered ${res.status()}, expected ${want}`);
  await shot(page, name);
}
async function part(name, run) {
  try {
    await run();
    console.log(`ok    ${name}`);
  } catch (e) {
    problems.push(`${name} stopped: ${e.message.slice(0, 600)}`);
  }
}

const feed = await (await fetch(`${BASE}/api/v1/feed?limit=20`)).json();
const recipe = feed.items.find((r) => /lemon rice/i.test(r.title)) ?? feed.items[0];
const question = (await (await fetch(`${BASE}/api/v1/help?limit=5`)).json()).items[0];

for (const size of Object.keys(SIZES)) {
  await part(`a visitor, ${size}`, async () => {
    const page = await open({ size });
    for (const [path, name] of [["/", "feed"], ["/fridge", "fridge"], ["/help", "help"], [`/help/${question.id}`, "question"], ["/search?q=rice", "search"], [`/r/${recipe.slug}`, "recipe"], [`/r/${recipe.slug}/cook`, "cook"], ["/u/aisha_eats", "profile"], ["/u/aisha_eats/followers", "followers"], ["/login", "login"], ["/signup", "signup"], ["/forgot-password", "forgot"]])
      await look(page, path, `${size}-visitor-${name}`);
    await look(page, "/admin", `${size}-visitor-admin`, 404);
    await look(page, "/no-such-page", `${size}-visitor-missing`, 404);
  });

  await part(`a new cook, ${size}`, async () => {
    const name = `new_${size}`;
    const page = await open({ size });
    await page.goto(`${BASE}/signup`);
    await page.getByLabel("Name", { exact: true }).fill("Nila Newcomer");
    await page.getByLabel("Username").fill(name);
    await page.getByLabel("Email").fill(`${name}@example.com`);
    await page.getByLabel("Password").fill("a-long-password");
    await page.getByRole("button", { name: "Create account" }).click();
    await page.waitForURL(/welcome/);
    await shot(page, `${size}-new-1-gear`);
    await page.getByRole("button", { name: "Next" }).click();
    await shot(page, `${size}-new-2-food`);
    await page.getByRole("button", { name: "Next" }).click();
    await shot(page, `${size}-new-3-cooks`);
    await page.getByRole("button", { name: "Open my fridge" }).click();
    await page.waitForURL(/fridge/);

    await page.goto(`${BASE}/new`);
    await shot(page, `${size}-new-4-editor`);
    const myself = page.getByRole("button", { name: /fill it in myself/ });
    if (await myself.isVisible()) await myself.click();
    await page.getByLabel("Title").fill(`Curd rice, ${size}`);
    for (const line of ["1 cup rice", "1 cup curd", "1 tsp mustard seeds"]) {
      await page.getByLabel("Add ingredients").fill(line);
      await page.getByRole("button", { name: "Add", exact: true }).click();
    }
    await page.getByLabel("Step 1", { exact: true }).fill("Mash the warm rice, stir in the curd and salt.");
    await page.getByRole("button", { name: "Publish" }).click();
    await page.waitForURL(/\/r\//);
    await shot(page, `${size}-new-5-published`);

    await page.goto(`${BASE}/help`);
    await page.getByLabel("Ask the kitchen").fill("Why does my curd rice turn sour by lunch?");
    await page.getByRole("button", { name: "Ask the kitchen" }).click();
    await page.waitForURL(/\/help\/.+/);
    await shot(page, `${size}-new-6-asked`);

    await page.goto(`${BASE}/messages/meera_cooks`);
    await page.getByLabel("Message Meera").fill("Hello! What do you pack for lunch?");
    await page.getByRole("button", { name: "Send", exact: true }).click();
    await page.getByText("Hello! What do you pack for lunch?").last().waitFor();
    await page.waitForTimeout(1500);
    await shot(page, `${size}-new-7-message`);
    await look(page, "/admin", `${size}-new-admin`, 404);
  });

  for (const theme of ["light", "dark"])
    await part(`Meera, the admin, ${size}, ${theme}`, async () => {
      const page = await open({ size, theme, email: "meera_cooks@demo.crunchly.app" });
      const paths = { feed: "/", recipe: `/r/${recipe.slug}`, fridge: "/fridge", help: "/help", question: `/help/${question.id}`, messages: "/messages/kenji_t", requests: "/messages", activity: "/activity", box: "/saved", cooked: "/saved?shelf=cooked", profile: "/u/meera_cooks", settings: "/settings", edit: "/profile/edit", new: "/new", admin: "/admin", "admin-reports": "/admin/reports", "admin-users": "/admin/users", "admin-content": "/admin/content", "admin-settings": "/admin/settings" };
      for (const [name, path] of Object.entries(paths)) await look(page, path, `${size}-cook-${name}-${theme}`);
    });
}

await browser.close();
console.log(problems.length ? `\n${problems.length} problems\n- ${[...new Set(problems)].join("\n- ")}` : "\nNo problems");
process.exit(problems.length ? 1 : 0);
