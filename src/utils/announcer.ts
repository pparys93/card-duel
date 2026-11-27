export interface Announcement {
  id: number;
  text: string;
}

// old entries are dropped; the region is a short history, not an archive
export const MAX_ANNOUNCEMENTS = 20;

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

  announcements = [...announcements, { id: nextId++, text: trimmed }].slice(-MAX_ANNOUNCEMENTS);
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
