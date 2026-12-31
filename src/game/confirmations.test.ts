import { describe, expect, it } from "vitest";
import { formatSoundConfirmation, getShortcutConfirmation } from "./confirmations";
import type { GameAction } from "./reducer";
import { makeHandCard, makeState } from "../test/helpers";

const fireball = makeHandCard("a", { name: "Fireball" });
const potion = makeHandCard("b", { name: "Potion" });

describe("getShortcutConfirmation", () => {
  describe("selecting a card", () => {
    it("names the card that was selected", () => {
      const state = makeState({ hand: [fireball, potion] });
      expect(getShortcutConfirmation({ type: "SELECT_CARD", instanceId: "b" }, state)).toBe("Potion selected.");
    });

    it("names the new card when another one was selected before", () => {
      const state = makeState({ hand: [fireball, potion], selectedInstanceId: "a" });
      expect(getShortcutConfirmation({ type: "SELECT_CARD", instanceId: "b" }, state)).toBe("Potion selected.");
    });

    it("says the selection was cleared when the same card is selected again (a toggle)", () => {
      const state = makeState({ hand: [fireball], selectedInstanceId: "a" });
      expect(getShortcutConfirmation({ type: "SELECT_CARD", instanceId: "a" }, state)).toBe("Selection cleared.");
    });

    it("has nothing to say about a card that isn't in the hand", () => {
      const state = makeState({ hand: [fireball] });
      expect(getShortcutConfirmation({ type: "SELECT_CARD", instanceId: "ghost" }, state)).toBeNull();
    });
  });

  describe("Esc (deselecting)", () => {
    it("says the selection was cleared", () => {
      const state = makeState({ hand: [fireball], selectedInstanceId: "a" });
      expect(getShortcutConfirmation({ type: "DESELECT_CARD" }, state)).toBe("Selection cleared.");
    });

    it("stays silent when nothing was selected", () => {
      expect(getShortcutConfirmation({ type: "DESELECT_CARD" }, makeState())).toBeNull();
    });
  });

  it.each<GameAction>([
    { type: "DRAW_CARD" },
    { type: "PLACE_CARD", slotIndex: 0 },
    { type: "END_PLAYER_TURN" },
  ])("leaves $type to the game log", (action) => {
    expect(getShortcutConfirmation(action, makeState({ hand: [fireball], selectedInstanceId: "a" }))).toBeNull();
  });
});

describe("formatSoundConfirmation", () => {
  it.each([
    [true, "Sound off."],
    [false, "Sound on."],
  ])("when muted is %s", (muted, sentence) => {
    expect(formatSoundConfirmation(muted)).toBe(sentence);
  });
});
