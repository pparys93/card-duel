import { useEffect, useRef } from "react";
import { formatGameEvent, formatNewGame, getGameEvents } from "../game/events";
import type { GameState } from "../game/types";
import { announce, announceAfterFocus, clearAnnouncements } from "../utils/announcer";
import { isScreenGuardActive } from "../utils/screenGuard";

// wiring only: the events and their wording live in game/events.ts, where they are tested
export function useGameLog(state: GameState) {
  const previousRef = useRef(state);

  useEffect(() => {
    const previous = previousRef.current;
    // updated before the early returns, so nothing is replayed once the screen guard goes away
    previousRef.current = state;

    // RESTART_GAME replaces the whole state; the old game's log means nothing in the new one
    if (previous.gameId !== state.gameId) {
      clearAnnouncements();
      if (!isScreenGuardActive()) announceAfterFocus(formatNewGame(state.player.mana));
      return;
    }

    // same rule as the sounds: nothing is announced for a board the player can't see
    if (isScreenGuardActive()) return;

    for (const event of getGameEvents(previous, state)) {
      announce(formatGameEvent(event));
    }
  }, [state]);
}
