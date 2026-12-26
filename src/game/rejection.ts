import { DRAW_COST, MAX_HAND_SIZE } from "./constants";
import { DRAW_BUTTON_TARGET, END_TURN_BUTTON_TARGET } from "../utils/shakeRequests";
import { allPlayerSlotsFull, canDrawCard, type GameAction } from "./reducer";
import type { GameState } from "./types";

// why a player action was rejected, as data; the sentence is built in formatRejection
export type Rejection =
  | { reason: "game-over" }
  | { reason: "not-your-turn" }
  | { reason: "already-drew" }
  | { reason: "hand-full" }
  | { reason: "not-enough-mana-to-draw"; cost: number; mana: number }
  | { reason: "not-enough-mana-for-card"; cardName: string; cost: number; mana: number }
  | { reason: "board-full" }
  | { reason: "no-card-selected" }
  | { reason: "slot-occupied" }
  // rejected by the reducer but impossible from the UI (slot out of range, card not in hand);
  // a generic reason keeps explainRejection from answering null for a rejected action
  | { reason: "unavailable" }
  // not a rule of the game (explainRejection never returns it); the UI reports it when a dragged
  // card is dropped away from a free slot
  | { reason: "drop-missed" }
  // like drop-missed, not returned by explainRejection: a number key that has no card behind it
  // (explainMissingCard reports it)
  | { reason: "no-card-at-position" };

// checked first for every action, since nothing else matters when the player can't act
function blockedByTurn(state: GameState): Rejection | null {
  if (state.gameEnded) return { reason: "game-over" };
  if (state.turn !== "player") return { reason: "not-your-turn" };
  return null;
}

// null means nothing to report (accepted, or rejected on purpose without a message);
// it mirrors the guards of gameReducer in the same order, and a property test keeps them in sync
export function explainRejection(state: GameState, action: GameAction): Rejection | null {
  switch (action.type) {
    case "SELECT_CARD": {
      const blocked = blockedByTurn(state);
      if (blocked) return blocked;

      // a second click on the selected card is a deselect: the reducer accepts it
      if (state.selectedInstanceId === action.instanceId) return null;

      const card = state.hand.find((c) => c.instanceId === action.instanceId);
      if (!card) return { reason: "unavailable" };
      if (allPlayerSlotsFull(state)) return { reason: "board-full" };
      if (card.mana > state.player.mana) {
        return {
          reason: "not-enough-mana-for-card",
          cardName: card.name,
          cost: card.mana,
          mana: state.player.mana,
        };
      }
      return null;
    }

    case "DRAW_CARD": {
      // the reducer's own predicate decides whether it's accepted; below only picks the reason
      if (canDrawCard(state)) return null;

      const blocked = blockedByTurn(state);
      if (blocked) return blocked;
      if (state.hasDrawnThisTurn) return { reason: "already-drew" };
      if (state.hand.length >= MAX_HAND_SIZE) return { reason: "hand-full" };
      // checked explicitly, so a condition later added to canDrawCard falls through to unavailable
      if (state.player.mana < DRAW_COST) {
        return { reason: "not-enough-mana-to-draw", cost: DRAW_COST, mana: state.player.mana };
      }
      return { reason: "unavailable" };
    }

    case "PLACE_CARD": {
      const blocked = blockedByTurn(state);
      if (blocked) return blocked;
      if (!state.selectedInstanceId) return { reason: "no-card-selected" };
      if (action.slotIndex < 0 || action.slotIndex >= state.playerBoard.length) {
        return { reason: "unavailable" };
      }
      if (state.playerBoard[action.slotIndex] !== undefined) return { reason: "slot-occupied" };

      const card = state.hand.find((c) => c.instanceId === state.selectedInstanceId);
      // SELECT_CARD only selects affordable cards from the hand, so this is a stale-state guard
      if (!card || card.mana > state.player.mana) return { reason: "unavailable" };
      return null;
    }

    case "END_PLAYER_TURN":
      return blockedByTurn(state);

    // silent on purpose: deselecting with nothing selected isn't a mistake; the other three
    // aren't player actions (the app sends them itself, and the enemy's turn may skip at random)
    case "DESELECT_CARD":
    case "PLAY_ENEMY_TURN":
    case "END_ENEMY_TURN":
    case "RESTART_GAME":
      return null;
  }
}

// a number key with no card behind it has no action for the reducer to judge, but the turn rules
// still come first: on the enemy's turn the answer is "not your turn", not "no card"
export function explainMissingCard(state: GameState): Rejection {
  return blockedByTurn(state) ?? { reason: "no-card-at-position" };
}

// the element a rejected action should shake when nobody clicked it (a keyboard shortcut); null when the
// action has no element of its own (S plays "the first free slot", Esc clears the selection)
export function getRejectionTarget(action: GameAction): string | null {
  switch (action.type) {
    case "SELECT_CARD":
      return action.instanceId;
    case "DRAW_CARD":
      return DRAW_BUTTON_TARGET;
    case "END_PLAYER_TURN":
      return END_TURN_BUTTON_TARGET;
    default:
      return null;
  }
}

export function formatRejection(rejection: Rejection): string {
  switch (rejection.reason) {
    case "game-over":
      return "The game is over.";
    case "not-your-turn":
      return "It's not your turn.";
    case "already-drew":
      return "You already drew a card this turn.";
    case "hand-full":
      return "Your hand is full.";
    case "not-enough-mana-to-draw":
      return `Not enough mana to draw. It costs ${rejection.cost}, you have ${rejection.mana}.`;
    case "not-enough-mana-for-card":
      return `Not enough mana for ${rejection.cardName}. It costs ${rejection.cost}, you have ${rejection.mana}.`;
    case "board-full":
      return "Your board is full.";
    case "no-card-selected":
      return "Select a card first.";
    case "slot-occupied":
      return "That slot is taken.";
    case "unavailable":
      return "That action isn't allowed.";
    case "drop-missed":
      return "Drop the card on a free slot.";
    case "no-card-at-position":
      return "There is no card in that position.";
  }
}
