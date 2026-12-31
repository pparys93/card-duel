import { useEffect, useEffectEvent } from "react";
import { formatSoundConfirmation } from "../game/confirmations";
import type { GameAction } from "../game/reducer";
import { getShortcutCommand, type MissingCardCommand } from "../game/shortcuts";
import type { GameState } from "../game/types";
import { announce } from "../utils/announcer";
import { isScreenGuardActive } from "../utils/screenGuard";
import { isSoundMuted, toggleSoundMuted } from "../utils/sounds";

export function useKeyboardShortcuts(
  state: GameState,
  dispatch: (command: GameAction | MissingCardCommand) => void,
  enabled: boolean,
) {
  // effect event: always sees the latest state, so the listener isn't re-registered after every action
  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (isScreenGuardActive()) return;
    const command = getShortcutCommand(event, state);
    if (command === null) return;

    if (command.type === "TOGGLE_SOUND") {
      toggleSoundMuted();
      // focus isn't on the mute button, so its aria-pressed change is not read out
      announce(formatSoundConfirmation(isSoundMuted()));
    } else {
      dispatch(command);
    }
  });

  useEffect(() => {
    if (!enabled) return;

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [enabled]);
}
