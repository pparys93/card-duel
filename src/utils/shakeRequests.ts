// a keyboard shortcut has no element under the pointer, so it asks the element to shake;
// same store pattern as announcer.ts and sounds.ts, read in React with useSyncExternalStore

// targets that are not a card (a card is addressed by its instanceId)
export const DRAW_BUTTON_TARGET = "draw-button";
export const END_TURN_BUTTON_TARGET = "end-turn-button";

export interface ShakeRequest {
  id: number;
  target: string;
}

// replaced (never mutated) on every request, so useSyncExternalStore can compare snapshots by reference
let latestRequest: ShakeRequest | null = null;
// keeps growing, so asking the same element twice is still a new request
let nextId = 1;
const listeners = new Set<() => void>();

export function getLatestShakeRequest(): ShakeRequest | null {
  return latestRequest;
}

export function requestShake(target: string): void {
  latestRequest = { id: nextId++, target };
  listeners.forEach((listener) => listener());
}

export function subscribeToShakeRequests(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
