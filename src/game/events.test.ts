import { describe, expect, it, vi } from "vitest";
import { cards } from "../data/cards";
import type { IconName } from "../data/icons";
import { formatGameEvent, formatNewGame, getGameEvents, type GameEvent } from "./events";
import { gameReducer, type GameAction } from "./reducer";
import type { GameState } from "./types";
import { emptyBoard, makeHandCard, makeState, mockRandom, mockUuids, mulberry32 } from "../test/helpers";

// uses the real reducer, so these tests break if the reducer and the events stop agreeing
function transition(state: GameState, action: GameAction): GameEvent[] {
  return getGameEvents(state, gameReducer(state, action));
}

const card = (id: IconName) => cards.find((c) => c.id === id)!;

const attack = makeHandCard("a", { name: "Fireball", type: "attack", stat: 3, mana: 2 });
const heal = makeHandCard("h", { id: "potion", name: "Potion", type: "heal", stat: 4, mana: 2 });

describe("getGameEvents", () => {
  describe("drawing a card", () => {
    it("reports the card that appeared in the hand and the mana left after paying for it", () => {
      mockRandom(0); // pickRandom(cards) -> the first card, Ensnare
      mockUuids();
      const state = makeState({ hand: [attack] });

      expect(transition(state, { type: "DRAW_CARD" })).toEqual([
        { type: "card-drawn", card: { ...card("ensnare"), instanceId: "uuid-1" }, manaAfter: 4 },
      ]);
    });
  });

  describe("drawing a second copy", () => {
    it("reports the drawn card when the hand already holds the same card", () => {
      mockRandom(0); // pickRandom(cards) -> Ensnare, which the hand already holds
      mockUuids();
      const state = makeState({ hand: [makeHandCard("a", { id: "ensnare" })] });

      expect(transition(state, { type: "DRAW_CARD" }).map((event) => event.type)).toEqual(["card-drawn"]);
    });
  });

  describe("a draw that clears the selection", () => {
    it("reports the cleared selection after the drawn card, when the selected card became too expensive", () => {
      mockRandom(0);
      mockUuids();
      const state = makeState({ hand: [attack], selectedInstanceId: "a", player: { hp: 20, mana: 2 } }); // the draw leaves 1, the card costs 2

      const events = transition(state, { type: "DRAW_CARD" });

      expect(events.map((event) => event.type)).toEqual(["card-drawn", "selection-cleared"]);
    });

    it("says nothing about a selection that is still affordable after the draw", () => {
      mockRandom(0);
      mockUuids();
      const state = makeState({ hand: [attack], selectedInstanceId: "a" }); // the draw leaves 4, the card costs 2

      expect(transition(state, { type: "DRAW_CARD" }).map((event) => event.type)).toEqual(["card-drawn"]);
    });
  });

  describe("playing a card (player)", () => {
    it("reports an attack with the damage it dealt and the enemy's HP afterwards", () => {
      const state = makeState({ hand: [attack], selectedInstanceId: "a" });

      expect(transition(state, { type: "PLACE_CARD", slotIndex: 0 })).toEqual([
        {
          type: "player-played",
          card: attack,
          slotIndex: 0,
          effect: { kind: "damage", amount: 3, hpAfter: 17 },
          manaAfter: 3,
        },
      ]);
    });

    it("reports the damage actually dealt, not the card's stat, on a finishing blow", () => {
      const finisher = makeHandCard("a", { type: "attack", stat: 7, mana: 2 });
      const state = makeState({ hand: [finisher], selectedInstanceId: "a", enemy: { hp: 3, mana: 5 } });

      const [event] = transition(state, { type: "PLACE_CARD", slotIndex: 0 });

      expect(event).toMatchObject({ effect: { kind: "damage", amount: 3, hpAfter: 0 } });
    });

    it("reports a heal with the HP restored and the player's HP afterwards", () => {
      const state = makeState({ hand: [heal], selectedInstanceId: "h", player: { hp: 15, mana: 5 } });

      expect(transition(state, { type: "PLACE_CARD", slotIndex: 2 })).toEqual([
        {
          type: "player-played",
          card: heal,
          slotIndex: 2,
          effect: { kind: "heal", amount: 4, hpAfter: 19 },
          manaAfter: 3,
        },
      ]);
    });

    it("reports the HP actually restored, not the card's stat, when the heal hits the cap", () => {
      const state = makeState({ hand: [heal], selectedInstanceId: "h", player: { hp: 18, mana: 5 } });

      const [event] = transition(state, { type: "PLACE_CARD", slotIndex: 0 });

      expect(event).toMatchObject({ effect: { kind: "heal", amount: 2, hpAfter: 20 } });
    });

    it("reports a heal at full HP as restoring nothing", () => {
      const state = makeState({ hand: [heal], selectedInstanceId: "h" });

      const [event] = transition(state, { type: "PLACE_CARD", slotIndex: 0 });

      expect(event).toMatchObject({ effect: { kind: "heal", amount: 0, hpAfter: 20 } });
    });

    it("reports 0 mana left when the card used all of it", () => {
      const state = makeState({ hand: [attack], selectedInstanceId: "a", player: { hp: 20, mana: 2 } });

      const [event] = transition(state, { type: "PLACE_CARD", slotIndex: 0 });

      expect(event).toMatchObject({ manaAfter: 0 });
    });

    it("reports only the new card when other slots are already taken", () => {
      const board = emptyBoard();
      board[0] = card("sunfire");
      const state = makeState({ hand: [attack], selectedInstanceId: "a", playerBoard: board });

      const events = transition(state, { type: "PLACE_CARD", slotIndex: 1 });

      expect(events).toHaveLength(1);
      expect(events[0]).toMatchObject({ type: "player-played", slotIndex: 1 });
    });
  });

  describe("the enemy's turn", () => {
    // reducer's Math.random order: skip check, then per card the card pick and the slot pick;
    // attack cards in data order: ensnare(1) fireball(6) frostbite(1) lightning(3) precision(4) sunfire(1)
    const enemyTurn = (overrides: Partial<GameState> = {}) =>
      makeState({ turn: "enemy", enemy: { hp: 20, mana: 5 }, ...overrides });

    it("reports the cards it played together, with the total damage and the player's HP", () => {
      mockRandom(0.9, 0, 0, 0.5, 0); // no skip; ensnare -> slot 0; lightning -> slot 1

      expect(transition(enemyTurn(), { type: "PLAY_ENEMY_TURN" })).toEqual([
        { type: "enemy-played", cards: [card("ensnare"), card("lightning")], damage: 5, playerHp: 15 },
      ]);
    });

    it("reports a single enemy card", () => {
      mockRandom(0.9, 0, 0, 0); // ensnare -> slot 0; the second pick costs more than the 0 mana left
      const state = enemyTurn({ enemy: { hp: 20, mana: 1 } });

      expect(transition(state, { type: "PLAY_ENEMY_TURN" })).toEqual([
        { type: "enemy-played", cards: [card("ensnare")], damage: 3, playerHp: 17 },
      ]);
    });

    it("lists the cards in slot order, not in the order they were played", () => {
      mockRandom(0.9, 0, 0.99, 0.5, 0); // ensnare -> slot 3 (first), lightning -> slot 0 (second)

      const [event] = transition(enemyTurn(), { type: "PLAY_ENEMY_TURN" });

      expect(event).toMatchObject({ cards: [card("lightning"), card("ensnare")] });
    });

    it("reports the damage actually dealt when the last card is lethal", () => {
      mockRandom(0.9, 0, 0, 0.5, 0); // 3 + 2 = 5 on the cards, but the player only had 4 HP
      const state = enemyTurn({ player: { hp: 4, mana: 5 } });

      const [event] = transition(state, { type: "PLAY_ENEMY_TURN" });

      expect(event).toMatchObject({ damage: 4, playerHp: 0 });
    });

    it("reports only the cards added by this step, not the ones already on the board", () => {
      mockRandom(0.9, 0, 0, 0.5, 0); // ensnare -> slot 1; lightning -> slot 2
      const board = emptyBoard();
      board[0] = card("fireball");

      const [event] = transition(enemyTurn({ enemyBoard: board }), { type: "PLAY_ENEMY_TURN" });

      expect(event).toMatchObject({ cards: [card("ensnare"), card("lightning")] });
    });

    it("reports nothing when the enemy skips its turn (the reducer returns the same state)", () => {
      mockRandom(0); // below ENEMY_SKIP_CHANCE
      expect(transition(enemyTurn(), { type: "PLAY_ENEMY_TURN" })).toEqual([]);
    });

    it("reports nothing when the card it picked costs more than it has (state changes, board does not)", () => {
      mockRandom(0.9, 0.2); // no skip; fireball costs 6, the enemy has 1
      expect(transition(enemyTurn({ enemy: { hp: 20, mana: 1 } }), { type: "PLAY_ENEMY_TURN" })).toEqual([]);
    });
  });

  describe("turns changing hands", () => {
    it("does not report a selection that ended with the turn", () => {
      const state = makeState({ hand: [attack], selectedInstanceId: "a", enemyHasHadFirstTurn: true });

      expect(transition(state, { type: "END_PLAYER_TURN" }).map((event) => event.type)).toEqual(["turn-started"]);
    });

    it("announces the enemy's turn with the mana it will have, grown for this turn", () => {
      const state = makeState({ enemyHasHadFirstTurn: true, enemy: { hp: 20, mana: 5 } });

      expect(transition(state, { type: "END_PLAYER_TURN" })).toEqual([
        { type: "turn-started", side: "enemy", mana: 7 },
      ]);
    });

    it("says the enemy played nothing when its board is empty as the turn ends", () => {
      const state = makeState({ turn: "enemy", player: { hp: 20, mana: 3 }, enemy: { hp: 20, mana: 9 } });

      expect(transition(state, { type: "END_ENEMY_TURN" })).toEqual([
        { type: "enemy-passed" },
        { type: "turn-started", side: "player", mana: 5 },
      ]);
    });

    it("does not say that when the enemy did play (those cards were reported when they were played)", () => {
      const board = emptyBoard();
      board[2] = card("ensnare");
      const state = makeState({ turn: "enemy", enemyBoard: board, player: { hp: 20, mana: 3 } });

      expect(transition(state, { type: "END_ENEMY_TURN" })).toEqual([
        { type: "turn-started", side: "player", mana: 5 },
      ]);
    });
  });

  describe("things that are not events", () => {
    it("ignores selecting and deselecting a card", () => {
      const state = makeState({ hand: [attack] });
      const selected = gameReducer(state, { type: "SELECT_CARD", instanceId: "a" });

      expect(getGameEvents(state, selected)).toEqual([]);
      expect(getGameEvents(selected, gameReducer(selected, { type: "DESELECT_CARD" }))).toEqual([]);
    });

    it("reports nothing for a rejected action (same state in, same state out)", () => {
      const state = makeState({ turn: "enemy" });
      expect(transition(state, { type: "DRAW_CARD" })).toEqual([]);
    });

    it("reports nothing when a new game replaces the old one (the new hand is not 'drawn')", () => {
      vi.spyOn(Math, "random").mockImplementation(mulberry32(1));
      const state = makeState({ gameEnded: true, winner: "enemy", player: { hp: 0, mana: 3 } });

      expect(transition(state, { type: "RESTART_GAME" })).toEqual([]);
    });
  });
});

describe("formatGameEvent", () => {
  const ensnare = card("ensnare");
  const lightning = card("lightning");
  const fireball = card("fireball");

  it.each<[string, GameEvent, string]>([
    [
      "a drawn attack card (name, cost, type and value)",
      { type: "card-drawn", card: attack, manaAfter: 4 },
      "You drew Fireball, 2 mana, Attack 3. You have 4 mana left.",
    ],
    [
      "a drawn heal card",
      { type: "card-drawn", card: heal, manaAfter: 1 },
      "You drew Potion, 2 mana, Heal 4. You have 1 mana left.",
    ],
    [
      "an attack (slots are numbered from 1)",
      { type: "player-played", card: ensnare, slotIndex: 0, effect: { kind: "damage", amount: 3, hpAfter: 17 }, manaAfter: 0 },
      "You played Ensnare in slot 1 for 3 damage. Enemy HP 17. You have 0 mana left.",
    ],
    [
      "a heal",
      { type: "player-played", card: heal, slotIndex: 3, effect: { kind: "heal", amount: 4, hpAfter: 19 }, manaAfter: 1 },
      "You played Potion in slot 4 and healed 4. Your HP 19. You have 1 mana left.",
    ],
    [
      "a heal at full HP",
      { type: "player-played", card: heal, slotIndex: 1, effect: { kind: "heal", amount: 0, hpAfter: 20 }, manaAfter: 2 },
      "You played Potion in slot 2, but your HP was already full. You have 2 mana left.",
    ],
    [
      "one enemy card",
      { type: "enemy-played", cards: [ensnare], damage: 3, playerHp: 17 },
      "Enemy played Ensnare for 3 damage. Your HP 17.",
    ],
    [
      "two enemy cards",
      { type: "enemy-played", cards: [ensnare, lightning], damage: 5, playerHp: 15 },
      "Enemy played Ensnare and Lightning for 5 damage. Your HP 15.",
    ],
    [
      "three enemy cards",
      { type: "enemy-played", cards: [ensnare, lightning, fireball], damage: 12, playerHp: 8 },
      "Enemy played Ensnare, Lightning and Fireball for 12 damage. Your HP 8.",
    ],
    [
      "the same enemy card twice",
      { type: "enemy-played", cards: [lightning, lightning], damage: 4, playerHp: 10 },
      "Enemy played Lightning twice for 4 damage. Your HP 10.",
    ],
    [
      "the same enemy card three times",
      { type: "enemy-played", cards: [ensnare, ensnare, ensnare], damage: 9, playerHp: 11 },
      "Enemy played Ensnare 3 times for 9 damage. Your HP 11.",
    ],
    [
      "a repeated enemy card next to another one",
      { type: "enemy-played", cards: [fireball, lightning, fireball], damage: 16, playerHp: 4 },
      "Enemy played Fireball twice and Lightning for 16 damage. Your HP 4.",
    ],
    ["an enemy turn without cards", { type: "enemy-passed" }, "Enemy played no cards."],
    ["a selection cleared by a draw", { type: "selection-cleared" }, "Selection cleared."],
    ["the player's turn", { type: "turn-started", side: "player", mana: 3 }, "Your turn. You have 3 mana."],
    ["the enemy's turn", { type: "turn-started", side: "enemy", mana: 5 }, "Enemy's turn."],
  ])("describes %s", (_label, event, sentence) => {
    expect(formatGameEvent(event)).toBe(sentence);
  });
});

describe("formatNewGame", () => {
  it("opens with the new game, then says whose turn it is and how much mana there is", () => {
    expect(formatNewGame(1)).toBe("New game. Your turn. You have 1 mana.");
  });

  it("uses the mana it is given", () => {
    expect(formatNewGame(3)).toBe("New game. Your turn. You have 3 mana.");
  });
});
