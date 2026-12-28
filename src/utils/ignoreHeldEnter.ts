import type { KeyboardEvent } from "react";

// a native button clicks again on every auto-repeat of a held Enter (Space clicks once, on release)
export function ignoreHeldEnter(event: KeyboardEvent) {
  if (event.repeat && event.key === "Enter") event.preventDefault();
}
