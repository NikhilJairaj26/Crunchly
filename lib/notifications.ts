import type { NotificationItem, UserSummary } from "./types";

/** How notifications are grouped, combined and worded. Shared with the mobile app, so no server imports. */
export const NOTIFICATION_GROUPS = {
  recipes: { label: "Your recipes", types: ["like", "save", "made", "comment", "reply"] },
  help: { label: "Kitchen help", types: ["answer", "solved"] },
  people: { label: "People", types: ["follow"] },
  messages: { label: "Messages", types: ["message"] },
} as const satisfies Record<string, { label: string; types: readonly NotificationItem["type"][] }>;

export type NotificationGroup = keyof typeof NOTIFICATION_GROUPS;
export const GROUP_KEYS = Object.keys(NOTIFICATION_GROUPS) as NotificationGroup[];

export type NotificationStack = {
  key: string;
  type: NotificationItem["type"];
  ids: string[];
  actors: UserSummary[];
  read: boolean;
  /** The newest one: its time, words and photo stand for the rest. */
  latest: NotificationItem;
};

export type NotificationSection = { label: "Today" | "This week" | "Earlier"; stacks: NotificationStack[] };

// Days turn over at midnight in India, like the week stamps on a profile.
const dayOf = (ms: number) => Math.floor((ms + 5.5 * 3600_000) / 86_400_000);

function sectionOf(iso: string, now: number): NotificationSection["label"] {
  const days = dayOf(now) - dayOf(new Date(iso).getTime());
  return days <= 0 ? "Today" : days < 7 ? "This week" : "Earlier";
}

/** Newest-first notifications, split by day and with similar ones combined ("Priya and 3 others tasted your dal"). */
export function stackNotifications(items: NotificationItem[], now = Date.now()): NotificationSection[] {
  const sections: NotificationSection[] = [];
  for (const n of items) {
    const label = sectionOf(n.createdAt, now);
    let section = sections.find((s) => s.label === label);
    if (!section) sections.push((section = { label, stacks: [] }));
    const key = `${label}:${n.type}:${n.recipe?.slug ?? n.question?.id ?? (n.type === "message" ? n.actor.id : "")}`;
    const stack = section.stacks.find((s) => s.key === key);
    if (!stack) {
      section.stacks.push({ key, type: n.type, ids: [n.id], actors: [n.actor], read: n.read, latest: n });
      continue;
    }
    stack.ids.push(n.id);
    stack.read &&= n.read;
    if (!stack.actors.some((a) => a.id === n.actor.id)) stack.actors.push(n.actor);
  }
  return sections;
}

/** "Priya", "Priya and Arjun", "Priya and 3 others". */
export function whoDid(actors: UserSummary[]) {
  const [first, second] = actors.map((a) => a.name.split(" ")[0]);
  if (actors.length === 1) return actors[0].name;
  if (actors.length === 2) return `${first} and ${second}`;
  return `${first} and ${actors.length - 1} others`;
}

/** The words after the names, split so the dish or question can be set in bold. */
export function whatHappened(s: NotificationStack): { verb: string; target?: string } {
  const { recipe, question } = s.latest;
  const many = s.actors.length > 1;
  switch (s.type) {
    case "like":
      return { verb: "tasted your", target: recipe?.title };
    case "save":
      return { verb: "saved your", target: recipe?.title };
    case "made":
      return { verb: "made your", target: recipe?.title };
    case "comment":
      return { verb: many || s.ids.length > 1 ? "left notes on your" : "left a note on your", target: recipe?.title };
    case "reply":
      return { verb: "replied to you on", target: recipe?.title };
    case "answer":
      return { verb: "answered", target: question?.title };
    case "solved":
      return { verb: "said your answer worked:", target: question?.title };
    case "message":
      return { verb: "sent you a message" };
    case "follow":
      return { verb: many ? "follow you now" : "follows you now" };
  }
}
