/** Tells the chat list that something moved, so it doesn't wait for its next look. */
const EVENT = "crunchly:chats";

export const chatsChanged = () => window.dispatchEvent(new Event(EVENT));

export function onChatsChanged(fn: () => void) {
  window.addEventListener(EVENT, fn);
  return () => window.removeEventListener(EVENT, fn);
}
