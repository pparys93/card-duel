import { afterEach, describe, expect, it, vi } from "vitest";

// the module keeps its list at module level, so every test loads a fresh copy
async function load() {
  vi.resetModules();
  return import("./announcer");
}

afterEach(() => {
  vi.useRealTimers();
});

describe("announcer", () => {
  it("starts empty", async () => {
    const { getAnnouncements } = await load();
    expect(getAnnouncements()).toEqual([]);
  });

  it("appends announcements in order, each with its own id", async () => {
    const { announce, getAnnouncements } = await load();

    announce("first");
    announce("second");

    const list = getAnnouncements();
    expect(list.map((entry) => entry.text)).toEqual(["first", "second"]);
    expect(new Set(list.map((entry) => entry.id)).size).toBe(2);
  });

  // a repeated rejection (d pressed three times) must be read out every time
  it("announces the same text again as a new entry", async () => {
    const { announce, getAnnouncements } = await load();

    announce("same");
    announce("same");

    const list = getAnnouncements();
    expect(list.map((entry) => entry.text)).toEqual(["same", "same"]);
    expect(list[0].id).not.toBe(list[1].id);
  });

  it("stores the text without surrounding whitespace", async () => {
    const { announce, getAnnouncements } = await load();
    announce("  Your turn  ");
    expect(getAnnouncements()[0].text).toBe("Your turn");
  });

  it.each(["", "   ", "\n\t"])("ignores blank text (%j)", async (blank) => {
    const { announce, getAnnouncements, subscribeToAnnouncements } = await load();
    const listener = vi.fn();
    subscribeToAnnouncements(listener);

    announce(blank);

    expect(getAnnouncements()).toEqual([]);
    expect(listener).not.toHaveBeenCalled();
  });

  // dropping an old entry while newer ones stayed made NVDA read out the whole region
  it("never drops an entry, however many are announced", async () => {
    const { announce, getAnnouncements } = await load();

    for (let i = 1; i <= 1000; i++) announce(`message ${i}`);

    const texts = getAnnouncements().map((entry) => entry.text);
    expect(texts).toHaveLength(1000);
    expect(texts[0]).toBe("message 1");
    expect(texts[999]).toBe("message 1000");
  });

  it("returns the same list object until something changes (stable snapshot)", async () => {
    const { announce, getAnnouncements } = await load();
    announce("one");

    const before = getAnnouncements();
    expect(getAnnouncements()).toBe(before);

    announce("two");
    expect(getAnnouncements()).not.toBe(before);
    // the old snapshot is untouched: the list is replaced, never mutated
    expect(before.map((entry) => entry.text)).toEqual(["one"]);
  });

  it("notifies subscribers once per change", async () => {
    const { announce, subscribeToAnnouncements } = await load();
    const listener = vi.fn();
    subscribeToAnnouncements(listener);

    announce("one");
    announce("two");

    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("stops notifying after unsubscribing", async () => {
    const { announce, subscribeToAnnouncements } = await load();
    const listener = vi.fn();
    const unsubscribe = subscribeToAnnouncements(listener);

    unsubscribe();
    announce("one");

    expect(listener).not.toHaveBeenCalled();
  });

  it("clears the list and notifies", async () => {
    const { announce, clearAnnouncements, getAnnouncements, subscribeToAnnouncements } = await load();
    announce("one");
    const listener = vi.fn();
    subscribeToAnnouncements(listener);

    clearAnnouncements();

    expect(getAnnouncements()).toEqual([]);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("does not notify when clearing an already empty list", async () => {
    const { clearAnnouncements, subscribeToAnnouncements } = await load();
    const listener = vi.fn();
    subscribeToAnnouncements(listener);

    clearAnnouncements();

    expect(listener).not.toHaveBeenCalled();
  });

  it("never reuses an id, also after a clear", async () => {
    const { announce, clearAnnouncements, getAnnouncements } = await load();
    announce("one");
    const firstId = getAnnouncements()[0].id;

    clearAnnouncements();
    announce("two");

    expect(getAnnouncements()[0].id).not.toBe(firstId);
  });
});

// a sentence that goes with a focus change must not land in the same task as the focus change
describe("announceAfterFocus", () => {
  it("announces in a later task, not at once", async () => {
    vi.useFakeTimers();
    const { announceAfterFocus, getAnnouncements } = await load();

    announceAfterFocus("New game.");
    expect(getAnnouncements()).toEqual([]);
    vi.runAllTimers();

    expect(getAnnouncements().map((entry) => entry.text)).toEqual(["New game."]);
  });
});
