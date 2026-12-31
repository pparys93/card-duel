import { describe, expect, it, vi } from "vitest";
import { cards } from "../data/cards";
import { deepFreeze } from "../utils/deepFreeze";
import { BOARD_SIZE, DRAW_COST, MAX_HAND_SIZE } from "./constants";
import { createInitialState } from "./initialState";
import { gameReducer, type GameAction } from "./reducer";
import {
  explainMissingCard,
  explainRejection,
  formatRejection,
  getRejectionTarget,
  type Rejection,
} from "./rejection";
import { DRAW_BUTTON_TARGET, END_TURN_BUTTON_TARGET } from "../utils/shakeRequests";
import type { GameState } from "./types";
import { emptyBoard, makeHandCard, makeState, mulberry32 } from "../test/helpers";

const cheap = makeHandCard("cheap", { name: "Cheap", mana: 1 });
const pricey = makeHandCard("pricey", { name: "Pricey", mana: 6 });
const fullBoard = () => emptyBoard().map(() => cards[0]);
const fullHand = () => Array.from({ length: MAX_HAND_SIZE }, (_, i) => makeHandCard(`card-${i}`));

const select = (instanceId: string): GameAction => ({ type: "SELECT_CARD", instanceId });
const place = (slotIndex: number): GameAction => ({ type: "PLACE_CARD", slotIndex });

// hand-built states reach what random play rarely does (a full board, two reasons at once) and
// states the reducer's invariants forbid, which pin down the order of checks
describe("explainRejection", () => {
  describe("turn and game over come first, whatever the action", () => {
    const actions: [string, GameAction][] = [
      ["SELECT_CARD", select("cheap")],
      ["DRAW_CARD", { type: "DRAW_CARD" }],
      ["PLACE_CARD", place(0)],
      ["END_PLAYER_TURN", { type: "END_PLAYER_TURN" }],
    ];

    it.each(actions)("%s during the enemy's turn", (_name, action) => {
      const state = makeState({ turn: "enemy", hand: [cheap], selectedInstanceId: "cheap" });
      expect(explainRejection(state, action)).toEqual({ reason: "not-your-turn" });
    });

    it.each(actions)("%s after the game ended", (_name, action) => {
      const state = makeState({ gameEnded: true, winner: "player", hand: [cheap], selectedInstanceId: "cheap" });
      expect(explainRejection(state, action)).toEqual({ reason: "game-over" });
    });

    it("game over wins over the enemy's turn", () => {
      const state = makeState({ gameEnded: true, winner: "enemy", turn: "enemy" });
      expect(explainRejection(state, { type: "END_PLAYER_TURN" })).toEqual({ reason: "game-over" });
    });
  });

  describe("selecting a card", () => {
    it("accepts an affordable card", () => {
      expect(explainRejection(makeState({ hand: [cheap] }), select("cheap"))).toBeNull();
    });

    it("accepts a second click on the selected card (it deselects), even if it became unaffordable", () => {
      const state = makeState({ hand: [pricey], selectedInstanceId: "pricey", player: { hp: 20, mana: 2 } });
      expect(explainRejection(state, select("pricey"))).toBeNull();
    });

    it("says what the card costs and what the player has", () => {
      expect(explainRejection(makeState({ hand: [pricey], enemy: { hp: 20, mana: 9 } }), select("pricey"))).toEqual({
        reason: "not-enough-mana-for-card",
        cardName: "Pricey",
        cost: 6,
        mana: 5,
      });
    });

    it("reports a full board before the mana", () => {
      const state = makeState({ hand: [pricey], playerBoard: fullBoard() });
      expect(explainRejection(state, select("pricey"))).toEqual({ reason: "board-full" });
    });

    it("reports a card that is not in the hand as unavailable", () => {
      expect(explainRejection(makeState({ hand: [cheap] }), select("ghost"))).toEqual({ reason: "unavailable" });
    });
  });

  describe("drawing a card", () => {
    it("accepts a draw when the reducer would", () => {
      expect(explainRejection(makeState({ hand: [cheap] }), { type: "DRAW_CARD" })).toBeNull();
    });

    it("reports the order: already drew, then a full hand, then mana", () => {
      const draw: GameAction = { type: "DRAW_CARD" };
      const broke = { hp: 20, mana: 0 };

      const everything = makeState({ hasDrawnThisTurn: true, hand: fullHand(), player: broke });
      expect(explainRejection(everything, draw)).toEqual({ reason: "already-drew" });

      const handAndMana = makeState({ hand: fullHand(), player: broke });
      expect(explainRejection(handAndMana, draw)).toEqual({ reason: "hand-full" });

      expect(explainRejection(makeState({ player: broke }), draw)).toEqual({
        reason: "not-enough-mana-to-draw",
        cost: DRAW_COST,
        mana: 0,
      });
    });
  });

  describe("placing a card", () => {
    const selected = { hand: [cheap], selectedInstanceId: "cheap" };

    it("accepts a free slot", () => {
      expect(explainRejection(makeState(selected), place(0))).toBeNull();
    });

    it("reports a missing selection, also before looking at the slot", () => {
      expect(explainRejection(makeState(), place(0))).toEqual({ reason: "no-card-selected" });
      expect(explainRejection(makeState(), place(-1))).toEqual({ reason: "no-card-selected" });
    });

    it("reports an occupied slot, and only that slot", () => {
      const board = emptyBoard();
      board[1] = cards[0];
      const state = makeState({ ...selected, playerBoard: board });

      expect(explainRejection(state, place(1))).toEqual({ reason: "slot-occupied" });
      expect(explainRejection(state, place(0))).toBeNull();
    });

    it.each([-1, BOARD_SIZE])("reports slot %i (out of range) as unavailable", (slotIndex) => {
      expect(explainRejection(makeState(selected), place(slotIndex))).toEqual({ reason: "unavailable" });
    });

    it("reports a selection that is no longer in the hand, or no longer affordable, as unavailable", () => {
      const gone = makeState({ hand: [], selectedInstanceId: "cheap" });
      expect(explainRejection(gone, place(0))).toEqual({ reason: "unavailable" });

      const broke = makeState({ ...selected, player: { hp: 20, mana: 0 } });
      expect(explainRejection(broke, place(0))).toEqual({ reason: "unavailable" });
    });
  });

  it("accepts ending the turn on the player's turn", () => {
    expect(explainRejection(makeState(), { type: "END_PLAYER_TURN" })).toBeNull();
  });

  describe("stays silent on purpose", () => {
    it("for DESELECT_CARD, with or without a selection", () => {
      expect(explainRejection(makeState(), { type: "DESELECT_CARD" })).toBeNull();
      const selected = makeState({ hand: [cheap], selectedInstanceId: "cheap" });
      expect(explainRejection(selected, { type: "DESELECT_CARD" })).toBeNull();
    });

    it.each<GameAction>([{ type: "PLAY_ENEMY_TURN" }, { type: "END_ENEMY_TURN" }, { type: "RESTART_GAME" }])(
      "for $type, which the app sends itself",
      (action) => {
        expect(explainRejection(makeState(), action)).toBeNull();
        expect(explainRejection(makeState({ turn: "enemy" }), action)).toBeNull();
      },
    );
  });
});

// the table above only checks explainRejection and random play rarely reaches a full board;
// here the reducer judges the same states, so a guard removed on either side breaks a case
describe("explainRejection agrees with the reducer on hand-built corner states", () => {
  const broke = { hp: 20, mana: 0 };
  const chosen = { hand: [cheap], selectedInstanceId: "cheap" };
  const occupied = emptyBoard();
  occupied[1] = cards[0];

  const corners: [string, GameState, GameAction][] = [
    // rejected
    // an affordable card, so the full board is the only thing standing in the way
    ["selecting with a full board", makeState({ hand: [cheap], playerBoard: fullBoard() }), select("cheap")],
    ["selecting an unaffordable card with a full board", makeState({ hand: [pricey], playerBoard: fullBoard() }), select("pricey")],
    ["selecting an unaffordable card", makeState({ hand: [pricey] }), select("pricey")],
    ["selecting after the game ended", makeState({ gameEnded: true, winner: "player", hand: [cheap] }), select("cheap")],
    ["selecting during the enemy's turn", makeState({ turn: "enemy", hand: [cheap] }), select("cheap")],
    ["selecting a card that is not in the hand", makeState({ hand: [cheap] }), select("ghost")],
    ["placing without a selection", makeState(), place(0)],
    ["placing on an occupied slot", makeState({ ...chosen, playerBoard: occupied }), place(1)],
    ["placing out of range", makeState(chosen), place(BOARD_SIZE)],
    ["placing a selection that is no longer affordable", makeState({ ...chosen, player: broke }), place(0)],
    ["placing after the game ended", makeState({ ...chosen, gameEnded: true, winner: "player" }), place(0)],
    ["drawing twice in a turn", makeState({ hasDrawnThisTurn: true }), { type: "DRAW_CARD" }],
    ["drawing with a full hand", makeState({ hand: fullHand() }), { type: "DRAW_CARD" }],
    ["drawing without mana", makeState({ player: broke }), { type: "DRAW_CARD" }],
    ["ending the turn during the enemy's turn", makeState({ turn: "enemy" }), { type: "END_PLAYER_TURN" }],
    ["ending the turn after the game ended", makeState({ gameEnded: true, winner: "enemy" }), { type: "END_PLAYER_TURN" }],
    // accepted ones, so the check can't pass by always answering "rejected"
    ["selecting an affordable card", makeState({ hand: [cheap] }), select("cheap")],
    ["deselecting by clicking the selected card", makeState({ hand: [pricey], selectedInstanceId: "pricey", player: { hp: 20, mana: 2 } }), select("pricey")],
    ["placing on a free slot", makeState(chosen), place(0)],
    ["drawing a card", makeState(), { type: "DRAW_CARD" }],
    ["ending the turn", makeState(), { type: "END_PLAYER_TURN" }],
  ];

  it.each(corners)("%s", (_label, state, action) => {
    const rejectedByReducer = gameReducer(state, action) === state;
    expect(explainRejection(state, action) !== null).toBe(rejectedByReducer);
  });
});

// the corner states above are hand-built; here the same agreement is checked on states that 
// seeded random play actually reaches, so a guard removed on either side breaks a case
describe("explainRejection agrees with the reducer under seeded random play", () => {
  const GAMES = 100;
  const MAX_STEPS = 400;

    // copy of the player branch of randomAction in reducer.invariants.test.ts (not exported there)
  function randomPlayerAction(state: GameState, rng: () => number): GameAction {
    const roll = rng();
    if (roll < 0.3) {
      const card = state.hand[Math.floor(rng() * (state.hand.length + 1))];
      return select(card?.instanceId ?? "ghost");
    }
    if (roll < 0.6) return place(Math.floor(rng() * (BOARD_SIZE + 2)) - 1); // -1 .. BOARD_SIZE
    if (roll < 0.75) return { type: "DRAW_CARD" };
    if (roll < 0.8) return { type: "DESELECT_CARD" };
    return { type: "END_PLAYER_TURN" };
  }

  it(`holds across ${GAMES} games`, { timeout: 30_000 }, () => {
    const seen = new Map<Rejection["reason"], number>();
    let accepted = 0;
    let rejected = 0;

    // only these can be rejected in the sense of a message; the rest is silent by design
    // (deselecting with nothing selected, an enemy turn that skips at random, an early restart)
    const reportable = new Set<GameAction["type"]>(["SELECT_CARD", "DRAW_CARD", "PLACE_CARD", "END_PLAYER_TURN"]);

    // applies the action once, because a draw consumes random numbers and compares
    function step(state: GameState, action: GameAction, label: string): GameState {
      const next = gameReducer(state, action);
      const rejection = explainRejection(state, action);

      if (reportable.has(action.type)) {
        expect(
          rejection !== null,
          `${label}, ${action.type}: reported ${JSON.stringify(rejection)}`,
        ).toBe(next === state);
      } else {
        expect(rejection, `${label}, ${action.type}: never reported`).toBeNull();
      }

      if (rejection) seen.set(rejection.reason, (seen.get(rejection.reason) ?? 0) + 1);
      if (reportable.has(action.type)) {
        if (next === state) rejected++;
        else accepted++;
      }
      return deepFreeze(next);
    }

    for (let seed = 1; seed <= GAMES; seed++) {
      const rng = mulberry32(seed);
      vi.spyOn(Math, "random").mockImplementation(rng);
      let state = deepFreeze(createInitialState());

      for (let i = 0; i < MAX_STEPS; i++) {
        const label = `seed ${seed}, step ${i}`;

        if (state.gameEnded) {
          for (let extra = 0; extra < 3; extra++) {
            state = step(state, randomPlayerAction(state, rng), `${label}, after the end`);
          }
          break;
        }

        if (state.turn === "player") {
          state = step(state, randomPlayerAction(state, rng), label);
          continue;
        }

        // enemy's turn: now and then the player jumps in (must be turned down); 
        // otherwise one of the two enemy actions runs
        const roll = rng();
        const action: GameAction =
          roll < 0.3
            ? randomPlayerAction(state, rng)
            : roll < 0.65
              ? { type: "PLAY_ENEMY_TURN" }
              : { type: "END_ENEMY_TURN" };
        state = step(state, action, label);
      }
    }

    // sanity: both outcomes happened and every reason random play can reach was produced, or the
    // agreement would pass without exercising those branches (board-full needs four cards in one
    // turn, so the case table covers it)
    expect(accepted).toBeGreaterThan(0);
    expect(rejected).toBeGreaterThan(0);
    for (const reason of [
      "game-over",
      "not-your-turn",
      "already-drew",
      "hand-full",
      "not-enough-mana-to-draw",
      "not-enough-mana-for-card",
      "no-card-selected",
      "slot-occupied",
      "unavailable",
    ] as const) {
      expect(seen.get(reason) ?? 0, `reason "${reason}" was never produced`).toBeGreaterThan(0);
    }
  });
});

// a number key with no card behind it never reaches the reducer, so explainRejection is not involved
describe("explainMissingCard", () => {
  it("reports the missing card on the player's turn", () => {
    expect(explainMissingCard(makeState())).toEqual({ reason: "no-card-at-position" });
  });

  it("lets the enemy's turn come first", () => {
    expect(explainMissingCard(makeState({ turn: "enemy" }))).toEqual({ reason: "not-your-turn" });
  });

  it("lets a finished game come before the enemy's turn", () => {
    const state = makeState({ gameEnded: true, winner: "enemy", turn: "enemy" });
    expect(explainMissingCard(state)).toEqual({ reason: "game-over" });
  });
});

// which element a rejected keyboard shortcut shakes (a click shakes its own element)
describe("getRejectionTarget", () => {
  it("points a card selection at that card", () => {
    expect(getRejectionTarget(select("cheap"))).toBe("cheap");
  });

  it("points Draw and End Turn at their own buttons", () => {
    expect(getRejectionTarget({ type: "DRAW_CARD" })).toBe(DRAW_BUTTON_TARGET);
    expect(getRejectionTarget({ type: "END_PLAYER_TURN" })).toBe(END_TURN_BUTTON_TARGET);
  });

  // S plays "the first free slot", which the player did not point at; Esc has nothing to shake
  it.each<GameAction>([
    place(0),
    { type: "DESELECT_CARD" },
    { type: "PLAY_ENEMY_TURN" },
    { type: "END_ENEMY_TURN" },
    { type: "RESTART_GAME" },
  ])("has no element for $type", (action) => {
    expect(getRejectionTarget(action)).toBeNull();
  });
});

describe("formatRejection", () => {
  it.each<[string, Rejection, string]>([
    ["the game being over", { reason: "game-over" }, "The game is over."],
    ["the wrong turn", { reason: "not-your-turn" }, "It's not your turn."],
    ["a second draw", { reason: "already-drew" }, "You already drew a card this turn."],
    ["a full hand", { reason: "hand-full" }, "Your hand is full."],
    [
      "too little mana to draw",
      { reason: "not-enough-mana-to-draw", cost: 1, mana: 0 },
      "Not enough mana to draw. It costs 1, you have 0.",
    ],
    [
      "too little mana for a card",
      { reason: "not-enough-mana-for-card", cardName: "Fireball", cost: 6, mana: 4 },
      "Not enough mana for Fireball. It costs 6, you have 4.",
    ],
    ["a full board", { reason: "board-full" }, "Your board is full."],
    ["no selected card", { reason: "no-card-selected" }, "Select a card first."],
    ["an occupied slot", { reason: "slot-occupied" }, "That slot is taken."],
    ["an unreachable case", { reason: "unavailable" }, "That action isn't allowed."],
    ["a drop away from a free slot", { reason: "drop-missed" }, "Drop the card on a free slot."],
    ["a number key with no card behind it", { reason: "no-card-at-position" }, "There is no card in that position."],
  ])("describes %s", (_label, rejection, sentence) => {
    expect(formatRejection(rejection)).toBe(sentence);
  });
});
