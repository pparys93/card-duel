import type { GameAction } from "./reducer";
import type { GameState } from "./types";

// a shortcut changes the state while focus stays put, and screen readers only report a state
// change on the focused element; shortcuts that leave no trace in the game log confirm in words

// call it for an accepted action, with the state from before it was applied
export function getShortcutConfirmation(action: GameAction, state: GameState): string | null {
  switch (action.type) {
    case "SELECT_CARD": {
      // the reducer treats a second select of the same card as a deselect
      if (state.selectedInstanceId === action.instanceId) return "Selection cleared.";
      const card = state.hand.find((c) => c.instanceId === action.instanceId);
      return card ? `${card.name} selected.` : null;
    }
    case "DESELECT_CARD":
      return state.selectedInstanceId !== null ? "Selection cleared." : null;
    default:
      // draw, place and end turn are described by getGameEvents already
      return null;
  }
}

// muting isn't a game action, so it has its own function
export function formatSoundConfirmation(muted: boolean): string {
  return muted ? "Sound off." : "Sound on.";
}
