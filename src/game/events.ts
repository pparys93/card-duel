import type { CardData } from "../types/card";
import type { GameState } from "./types";
import { describeCard } from "../utils/describeCard";

// what a played card actually did, measured from the state before and after (not read from the card):
// a heal at full HP restores 0, a finishing blow removes only the HP the target had left
export interface PlayEffect {
  kind: "damage" | "heal";
  amount: number;
  // after the play: the enemy's HP for damage, the player's HP for a heal
  hpAfter: number;
}

// manaAfter is here because the panel no longer announces mana, so only the log says what is left
export type GameEvent =
  | { type: "card-drawn"; card: CardData; manaAfter: number }
  | { type: "player-played"; card: CardData; slotIndex: number; effect: PlayEffect; manaAfter: number }
  // one event per enemy turn: the state keeps the final slots, not the order of play
  | { type: "enemy-played"; cards: CardData[]; damage: number; playerHp: number }
  | { type: "enemy-passed" }
  | { type: "selection-cleared" }
  | { type: "turn-started"; side: "player" | "enemy"; mana: number };

// pure: reads only its arguments, so it can be tested without a browser
export function getGameEvents(previous: GameState, next: GameState): GameEvent[] {
  // RESTART_GAME swaps the whole state for a new game; nothing "happened" between the two games
  if (previous.gameId !== next.gameId) return [];

  const events: GameEvent[] = [];

  // DRAW_CARD adds a card to the hand
  const previousIds = new Set(previous.hand.map((card) => card.instanceId));
  for (const card of next.hand) {
    if (!previousIds.has(card.instanceId)) events.push({ type: "card-drawn", card, manaAfter: next.player.mana });
  }

  // a draw (the only step that grows the hand) drops a selection the player can no longer afford
  if (previous.selectedInstanceId !== null && next.selectedInstanceId === null && next.hand.length > previous.hand.length) {
    events.push({ type: "selection-cleared" });
  }

  // PLACE_CARD fills a player slot
  next.playerBoard.forEach((card, slotIndex) => {
    if (card === undefined || previous.playerBoard[slotIndex] !== undefined) return;

    const effect: PlayEffect =
      card.type === "attack"
        ? { kind: "damage", amount: previous.enemy.hp - next.enemy.hp, hpAfter: next.enemy.hp }
        : { kind: "heal", amount: next.player.hp - previous.player.hp, hpAfter: next.player.hp };
    events.push({ type: "player-played", card, slotIndex, effect, manaAfter: next.player.mana });
  });

  // PLAY_ENEMY_TURN fills enemy slots
  const enemyCards: CardData[] = [];
  next.enemyBoard.forEach((card, slotIndex) => {
    if (card !== undefined && previous.enemyBoard[slotIndex] === undefined) enemyCards.push(card);
  });
  if (enemyCards.length > 0) {
    events.push({
      type: "enemy-played",
      cards: enemyCards,
      damage: previous.player.hp - next.player.hp,
      playerHp: next.player.hp,
    });
  }

  // END_PLAYER_TURN and END_ENEMY_TURN hand the turn over
  if (previous.turn !== next.turn) {
    // a skipped enemy turn doesn't change the state (the reducer returns the same object), so an
    // empty enemy board at turn end is the only trace; skipping and "can't afford the pick" look alike
    if (previous.turn === "enemy" && !previous.enemyBoard.some((card) => card !== undefined)) {
      events.push({ type: "enemy-passed" });
    }
    events.push({
      type: "turn-started",
      side: next.turn,
      mana: next.turn === "player" ? next.player.mana : next.enemy.mana,
    });
  }

  return events;
}

// "Lightning and Lightning" reads badly aloud, so cards with the same name are counted instead
function joinNames(cards: CardData[]): string {
  const counts = new Map<string, number>();
  for (const card of cards) counts.set(card.name, (counts.get(card.name) ?? 0) + 1);

  const parts = [...counts].map(([name, count]) =>
    count === 1 ? name : count === 2 ? `${name} twice` : `${name} ${count} times`,
  );
  if (parts.length <= 1) return parts.join("");
  return `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}

function manaLeft(mana: number): string {
  return `You have ${mana} mana left.`;
}

// events are data; this is the one place that turns them into English sentences
export function formatGameEvent(event: GameEvent): string {
  switch (event.type) {
    case "card-drawn":
      return `You drew ${describeCard(event.card)}. ${manaLeft(event.manaAfter)}`;
    case "player-played": {
      const played = `You played ${event.card.name} in slot ${event.slotIndex + 1}`;
      const { kind, amount, hpAfter } = event.effect;
      const mana = manaLeft(event.manaAfter);
      if (kind === "damage") return `${played} for ${amount} damage. Enemy HP ${hpAfter}. ${mana}`;
      if (amount === 0) return `${played}, but your HP was already full. ${mana}`;
      return `${played} and healed ${amount}. Your HP ${hpAfter}. ${mana}`;
    }
    case "enemy-played":
      return `Enemy played ${joinNames(event.cards)} for ${event.damage} damage. Your HP ${event.playerHp}.`;
    case "enemy-passed":
      return "Enemy played no cards.";
    case "selection-cleared":
      return "Selection cleared.";
    case "turn-started":
      return event.side === "player" ? `Your turn. You have ${event.mana} mana.` : "Enemy's turn.";
  }
}

// a restart is not an event (getGameEvents returns [] for it), so its sentence is built here
export function formatNewGame(mana: number): string {
  return `New game. ${formatGameEvent({ type: "turn-started", side: "player", mana })}`;
}
