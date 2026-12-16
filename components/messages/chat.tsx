"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowBendUpLeft, ArrowLeft, BellSlash, Camera, DotsThree, PaperPlaneRight, Trash, X } from "@phosphor-icons/react";
import { toast } from "sonner";

import { SpoonIcon } from "@/components/recipe/spoon-icon";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm";
import { ReportButton } from "@/components/user/report-button";
import { api, RequestError, uploadImage } from "@/lib/client/api";
import { chatsChanged } from "@/lib/client/chats";
import { refreshUnread } from "@/lib/client/unread";
import { cn } from "@/lib/cn";
import { coverFor } from "@/lib/covers";
import type { Chat as ChatData, ChatMessage } from "@/lib/types";
import { SharedCard } from "./shared-card";

// Days and times in India, like the rest of the site, so the server and the browser agree.
const ZONE = { timeZone: "Asia/Kolkata" };
const dayKey = new Intl.DateTimeFormat("en-CA", { ...ZONE, year: "numeric", month: "2-digit", day: "2-digit" });
const dayName = new Intl.DateTimeFormat("en-GB", { ...ZONE, weekday: "long", day: "numeric", month: "long" });
const clock = new Intl.DateTimeFormat("en-GB", { ...ZONE, hour: "numeric", minute: "2-digit", hour12: true });

function dayLabel(iso: string) {
  const key = dayKey.format(new Date(iso));
  if (key === dayKey.format(new Date())) return "Today";
  if (key === dayKey.format(new Date(Date.now() - 86_400_000))) return "Yesterday";
  return dayName.format(new Date(iso));
}

function merge(a: ChatMessage[], b: ChatMessage[]) {
  const byId = new Map([...a, ...b].map((m) => [m.id, m]));
  return [...byId.values()].sort((x, y) => x.createdAt.localeCompare(y.createdAt) || x.id.localeCompare(y.id));
}

const errorText = (e: unknown, fallback: string) => (e instanceof RequestError ? e.message : fallback);

/** One chat. Their words sit on their own cook's colour, yours stay plain. */
export function Chat({ initial, uploadsEnabled }: { initial: ChatData; uploadsEnabled: boolean }) {
  const [chat, setChat] = useState(initial);
  const [text, setText] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [sending, setSending] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);

  const other = chat.with;
  const first = other.name.split(" ")[0];
  const path = `/messages/${other.username}`;
  const color = coverFor(other.username);

  const since = useRef(initial.now);
  const scroller = useRef<HTMLDivElement>(null);
  const atBottom = useRef(true);
  const heightBefore = useRef<number | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const lastActive = useRef(0);

  const markRead = useCallback(async () => {
    await api(`${path}/read`, { method: "POST" }).catch(() => {});
    void refreshUnread();
    chatsChanged();
  }, [path]);

  const pull = useCallback(async () => {
    const next = await api<ChatData>(`${path}?since=${encodeURIComponent(since.current)}`);
    since.current = next.now;
    setChat((c) => {
      const known = new Set(c.messages.map((m) => m.id));
      const fresh = next.messages.filter((m) => !known.has(m.id));
      if (fresh.length) lastActive.current = Date.now();
      if (fresh.some((m) => !m.mine)) void markRead();
      return { ...next, messages: merge(c.messages, next.messages), earlier: c.earlier };
    });
  }, [path, markRead]);

  useEffect(() => {
    lastActive.current = Date.now();
    void markRead();
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    // Every 3 seconds while people are talking, every 12 once it has gone quiet, never in a hidden tab.
    const loop = async () => {
      if (document.visibilityState === "visible") await pull().catch(() => {});
      if (!stopped) timer = setTimeout(loop, Date.now() - lastActive.current < 120_000 ? 3000 : 12_000);
    };
    timer = setTimeout(loop, 3000);
    const wake = () => {
      if (document.visibilityState !== "visible") return;
      lastActive.current = Date.now();
      clearTimeout(timer);
      void loop();
    };
    document.addEventListener("visibilitychange", wake);
    return () => {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [pull, markRead]);

  // Stay at the newest message, unless they've scrolled up. Older pages keep the place.
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    if (heightBefore.current !== null) {
      el.scrollTop += el.scrollHeight - heightBefore.current;
      heightBefore.current = null;
    } else if (atBottom.current) el.scrollTop = el.scrollHeight;
  }, [chat.messages, sending]);

  async function loadEarlier() {
    setBusy(true);
    try {
      const older = await api<ChatData>(`${path}?before=${encodeURIComponent(chat.earlier!)}`);
      heightBefore.current = scroller.current?.scrollHeight ?? null;
      setChat((c) => ({ ...c, messages: merge(older.messages, c.messages), earlier: older.earlier }));
    } catch (e) {
      toast.error(errorText(e, "Couldn't load older messages."));
    } finally {
      setBusy(false);
    }
  }

  async function send() {
    const body = text.trim();
    if ((!body && !photo) || sending !== null) return;
    const held = { text, photo, replyTo };
    atBottom.current = true;
    setSending(body || "A photo");
    setText("");
    setPhoto(null);
    setReplyTo(null);
    try {
      await api(path, { method: "POST", json: { body: body || null, photoUrl: held.photo, replyToId: held.replyTo?.id } });
      lastActive.current = Date.now();
      await pull().catch(() => {});
      chatsChanged();
    } catch (e) {
      // Nothing they typed is lost.
      setText((t) => t || held.text);
      setPhoto(held.photo);
      setReplyTo(held.replyTo);
      toast.error(errorText(e, "That didn't send. Try again."));
    } finally {
      setSending(null);
      input.current?.focus();
    }
  }

  async function addPhoto(f: File | undefined) {
    if (!f) return;
    setBusy(true);
    try {
      setPhoto(await uploadImage(f, "message"));
    } catch (e) {
      toast.error(errorText(e, "Upload failed. Try a different photo."));
    } finally {
      setBusy(false);
      if (file.current) file.current.value = "";
    }
  }

  const patch = (id: string, change: Partial<ChatMessage>) => setChat((c) => ({ ...c, messages: c.messages.map((m) => (m.id === id ? { ...m, ...change } : m)) }));

  async function taste(m: ChatMessage) {
    patch(m.id, { tasted: !m.tasted });
    await api(`/message/${m.id}/tasted`, { method: m.tasted ? "DELETE" : "PUT" }).catch((e) => {
      patch(m.id, { tasted: m.tasted });
      toast.error(errorText(e, "Couldn't do that."));
    });
  }

  async function remove(m: ChatMessage) {
    patch(m.id, { deleted: true, body: null, photoUrl: null, recipe: null, question: null, note: null, replyTo: null, tasted: false });
    try {
      await api(`/message/${m.id}`, { method: "DELETE" });
      chatsChanged();
    } catch (e) {
      patch(m.id, m);
      toast.error(errorText(e, "Couldn't delete that."));
    }
  }

  const { messages, seenAt } = chat;
  const lastSeen = seenAt ? messages.findLast((m) => m.mine && !m.deleted && m.createdAt <= seenAt)?.id : undefined;
  const lastMine = messages.at(-1)?.mine;

  return (
    <section aria-label={`Chat with ${other.name}`} className="flex h-full min-w-0 flex-col">
      <header className="flex items-center gap-3 border-b border-line px-4 py-2.5 lg:mr-14 lg:px-6 lg:pt-0 lg:pb-3.5">
        <Link href="/messages" aria-label="All messages" className="-ml-2 flex size-11 items-center justify-center rounded-full hover:bg-wash lg:hidden">
          <ArrowLeft size={22} />
        </Link>
        <Link href={`/u/${other.username}`} className="flex min-w-0 flex-1 items-center gap-3">
          <Avatar name={other.name} username={other.username} image={other.image} size={42} />
          <span className="min-w-0 leading-tight">
            <span className="flex items-center gap-1.5 font-bold">
              <span className="truncate">{other.name}</span>
              {chat.muted ? <BellSlash size={15} aria-label="Muted" /> : null}
            </span>
            <span className="block truncate text-sm text-ink-2">@{other.username}</span>
          </span>
        </Link>
        {chat.id ? <ChatMenu chat={chat} onMuted={(muted) => setChat((c) => ({ ...c, muted }))} /> : null}
      </header>

      <div
        ref={scroller}
        onScroll={(e) => {
          const el = e.currentTarget;
          atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        }}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 lg:px-6"
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        tabIndex={0}
      >
        {chat.earlier ? (
          <div className="mb-4 flex justify-center">
            <Button variant="ghost" size="sm" pending={busy} onClick={loadEarlier}>
              Older messages
            </Button>
          </div>
        ) : null}
        {!messages.length && sending === null ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <Avatar name={other.name} username={other.username} image={other.image} size={72} className="text-2xl" />
            <p className="display mt-4 text-3xl">Say something to {first}</p>
            <p className="mt-2 max-w-xs text-ink-2">Ask about a dish, or send one over.</p>
          </div>
        ) : null}

        <ol style={{ "--c": color.bg, "--t": color.fg } as React.CSSProperties}>
          {messages.map((m, i) => {
            const before = messages[i - 1];
            const after = messages[i + 1];
            const newDay = !before || dayKey.format(new Date(before.createdAt)) !== dayKey.format(new Date(m.createdAt));
            const lastInRun = !after || after.mine !== m.mine || new Date(after.createdAt).getTime() - new Date(m.createdAt).getTime() > 5 * 60_000;
            const shared = m.recipe || m.question || m.note;
            return (
              <Fragment key={m.id}>
                {newDay ? (
                  <li className="display mt-6 mb-3 text-xl first:mt-0" suppressHydrationWarning>
                    {dayLabel(m.createdAt)}
                  </li>
                ) : null}
                <li className={cn("group flex flex-col", m.mine ? "items-end" : "items-start", lastInRun ? "mb-3" : "mb-1")}>
                  <div className={cn("flex max-w-full items-center gap-1", m.mine && "flex-row-reverse")}>
                    <div
                      tabIndex={m.deleted ? undefined : 0}
                      onClick={() => setPicked((p) => (p === m.id ? null : m.id))}
                      className={cn("relative max-w-[min(26rem,72vw)] min-w-0 rounded-xl", m.tasted && "mb-2")}
                    >
                      {m.deleted ? (
                        <p className="rounded-xl px-3.5 py-2 text-ink-3 shadow-[inset_0_0_0_1.5px_var(--line)]">Deleted message</p>
                      ) : (
                        <div className="flex flex-col gap-1">
                          {shared ? <SharedCard message={m} /> : null}
                          {m.photoUrl ? (
                            <a href={m.photoUrl} target="_blank" rel="noopener">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={m.photoUrl} alt="Photo" loading="lazy" className="aspect-square w-60 rounded-xl bg-wash object-cover" />
                            </a>
                          ) : null}
                          {m.body || (!shared && !m.photoUrl) ? (
                            <div className={cn("w-fit max-w-full rounded-xl px-3.5 py-2", m.mine ? "self-end bg-wash-2" : "bg-[var(--c)] font-medium text-[var(--t)]")}>
                              {m.replyTo ? (
                                <p className="mb-1.5 border-l-[3px] border-current pl-2.5 text-sm leading-snug">
                                  <b className="block">{m.replyTo.mine ? "You" : first}</b>
                                  <span className="line-clamp-2">{m.replyTo.text}</span>
                                </p>
                              ) : null}
                              <p className="break-words whitespace-pre-wrap">{m.body ?? "Whatever was shared here is gone now."}</p>
                            </div>
                          ) : null}
                        </div>
                      )}
                      {m.tasted ? (
                        <span title="Tasted" className={cn("absolute -bottom-2.5 flex size-7 items-center justify-center rounded-full bg-haldi text-haldi-ink ring-2 ring-counter", m.mine ? "-left-3.5" : "-right-3.5")}>
                          <SpoonIcon filled className="size-4" />
                          <span className="sr-only">Tasted</span>
                        </span>
                      ) : null}
                    </div>
                    {!m.deleted ? (
                      <div className={cn("flex shrink-0 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100", picked === m.id ? "opacity-100" : "pointer-coarse:pointer-events-none")}>
                        {!m.mine ? (
                          <Action label={m.tasted ? "Take back Tasted" : "Tasted"} pressed={m.tasted} onClick={() => taste(m)}>
                            <SpoonIcon filled={m.tasted} className="size-5" />
                          </Action>
                        ) : null}
                        <Action
                          label="Reply to this"
                          onClick={() => {
                            setReplyTo(m);
                            input.current?.focus();
                          }}
                        >
                          <ArrowBendUpLeft size={18} />
                        </Action>
                        {m.mine ? (
                          <Action label="Delete" onClick={() => remove(m)}>
                            <Trash size={18} />
                          </Action>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                  {lastInRun || m.id === lastSeen ? (
                    <p className="mt-1 px-1 text-xs text-ink-2 tabular">
                      {lastInRun ? clock.format(new Date(m.createdAt)) : null}
                      {m.id === lastSeen ? <span className="font-bold text-ink"> Seen</span> : null}
                    </p>
                  ) : null}
                </li>
              </Fragment>
            );
          })}
        </ol>
        {sending !== null ? <p className="mb-3 ml-auto w-fit max-w-[min(26rem,72vw)] rounded-xl bg-wash-2 px-3.5 py-2 break-words whitespace-pre-wrap opacity-60">{sending}</p> : null}
        {chat.waiting && lastMine ? <p className="mt-4 text-sm text-ink-2">{first} doesn&apos;t follow you, so this waits in their Requests until they answer.</p> : null}
      </div>

      {chat.request ? (
        <div className="mx-4 mb-1 rounded-xl bg-wash px-4 py-3 lg:mx-6">
          <p>
            <b>{first} wants to talk.</b> Answer and it moves to your chats. They can&apos;t see that you&apos;ve read it.
          </p>
        </div>
      ) : null}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
        className="border-t border-line px-3 py-2.5 lg:px-6 lg:pt-3 lg:pb-0"
      >
        {replyTo ? (
          <div className="mb-2 flex items-center gap-2 rounded-lg bg-wash py-1.5 pr-1 pl-3 text-sm">
            <span className="min-w-0 flex-1 border-l-[3px] border-ink pl-2.5 leading-snug">
              <b className="block">Replying to {replyTo.mine ? "yourself" : first}</b>
              <span className="block truncate text-ink-2">{replyTo.body ?? replyTo.recipe?.title ?? replyTo.question?.title ?? replyTo.note?.body ?? "A photo"}</span>
            </span>
            <Action label="Don't reply" onClick={() => setReplyTo(null)}>
              <X size={16} />
            </Action>
          </div>
        ) : null}
        {photo ? (
          <div className="relative mb-2 w-fit">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt="Photo to send" className="size-24 rounded-xl bg-wash object-cover" />
            <button type="button" onClick={() => setPhoto(null)} aria-label="Remove photo" className="absolute -top-2 -right-2 flex size-7 items-center justify-center rounded-full bg-ink text-counter">
              <X size={14} weight="bold" />
            </button>
          </div>
        ) : null}
        <div className="flex items-end gap-2">
          {uploadsEnabled ? (
            <>
              <input ref={file} type="file" accept="image/*" hidden onChange={(e) => void addPhoto(e.target.files?.[0])} />
              <button type="button" onClick={() => file.current?.click()} disabled={busy || Boolean(photo)} aria-label="Add a photo" className="flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-wash disabled:opacity-50">
                <Camera size={24} />
              </button>
            </>
          ) : null}
          <textarea
            ref={input}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              lastActive.current = Date.now();
            }}
            onKeyDown={(e) => {
              // Enter sends with a real keyboard. On a phone it's a new line.
              if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing || !window.matchMedia("(pointer: fine)").matches) return;
              e.preventDefault();
              void send();
            }}
            rows={1}
            maxLength={2000}
            aria-label={`Message ${first}`}
            placeholder={`Message ${first}`}
            className="field-sizing-content max-h-36 min-h-11 min-w-0 flex-1 resize-none rounded-xl bg-wash px-4 py-2.5 outline-none placeholder:text-ink-3 focus:ring-2 focus:ring-ink"
          />
          <button
            type="submit"
            disabled={(!text.trim() && !photo) || sending !== null}
            aria-label="Send"
            className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-ink transition-opacity disabled:opacity-40"
          >
            <PaperPlaneRight size={20} weight="fill" />
          </button>
        </div>
      </form>
    </section>
  );
}

function Action({ label, pressed, onClick, children }: { label: string; pressed?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} aria-pressed={pressed} className="flex size-9 items-center justify-center rounded-full text-ink-2 hover:bg-wash hover:text-ink">
      {children}
    </button>
  );
}

function ChatMenu({ chat, onMuted }: { chat: ChatData; onMuted: (muted: boolean) => void }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [pending, setPending] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const { username, name } = chat.with;

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  async function mute() {
    try {
      await api(`/messages/${username}/mute`, { method: chat.muted ? "DELETE" : "PUT" });
      onMuted(!chat.muted);
      setOpen(false);
      toast(chat.muted ? "You'll hear about new messages again" : "Muted. New messages won't ring the bell");
      chatsChanged();
      void refreshUnread();
    } catch (e) {
      toast.error(errorText(e, "Couldn't do that."));
    }
  }

  async function blockThem() {
    setPending(true);
    try {
      await api(`/users/${username}/block`, { method: "PUT" });
      toast(`Blocked ${name}`);
      chatsChanged();
      void refreshUnread();
      router.push("/messages");
    } catch (e) {
      toast.error(errorText(e, "Couldn't block them."));
      setPending(false);
    }
  }

  const item = "block w-full rounded-lg px-3 py-2.5 text-left hover:bg-wash";
  return (
    <div className="relative" ref={root}>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-label="Chat options" aria-expanded={open} className="flex size-11 items-center justify-center rounded-full hover:bg-wash">
        <DotsThree size={26} weight="bold" />
      </button>
      {open ? (
        <div className="absolute right-0 z-20 mt-1 w-52 rounded-xl bg-paper p-1.5 shadow-[0_0_0_1px_var(--line),0_20px_40px_-18px_var(--shadow)]">
          <button type="button" onClick={mute} className={item}>
            {chat.muted ? "Unmute" : "Mute"}
          </button>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setConfirm(true);
            }}
            className={item}
          >
            Block {name.split(" ")[0]}
          </button>
          <div className="px-1.5 py-1.5">
            <ReportButton targetType="conversation" targetId={chat.id!} signedIn label="Report this chat" />
          </div>
        </div>
      ) : null}
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title={`Block ${name}?`}
        body="Neither of you can write to the other, and this chat disappears from both lists. They aren't told."
        confirmLabel="Block"
        pending={pending}
        onConfirm={blockThem}
      />
    </div>
  );
}
