export interface Announcement {
  id: number;
  text: string;
}

// the list is replaced (never mutated) on every change, so useSyncExternalStore
// can compare snapshots by reference
let announcements: readonly Announcement[] = [];
// keeps growing after a clear, so React keys are never reused
let nextId = 1;
const listeners = new Set<() => void>();

function notify(): void {
  listeners.forEach((listener) => listener());
}

export function getAnnouncements(): readonly Announcement[] {
  return announcements;
}

export function announce(text: string): void {
  const trimmed = text.trim();
  if (trimmed === "") return;

  // entries are only added; dropping an old one while newer ones stayed made NVDA read out
  // the whole region on every later update, so only a restart removes them (all at once)
  announcements = [...announcements, { id: nextId++, text: trimmed }];
  notify();
}

export function clearAnnouncements(): void {
  if (announcements.length === 0) return;

  announcements = [];
  notify();
}

// lets React re-render when the list changes (see useSyncExternalStore in Announcer)
export function subscribeToAnnouncements(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// NVDA can lose a sentence that arrives together with a focus change, so it is added in a later task
export function announceAfterFocus(text: string): void {
  setTimeout(() => announce(text), 0);
}
