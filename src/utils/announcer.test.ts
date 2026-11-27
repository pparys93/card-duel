import { describe, expect, it, vi } from "vitest";

// the module keeps its list at module level, so every test loads a fresh copy
async function load() {
  vi.resetModules();
  return import("./announcer");
}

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

  it("keeps only the latest MAX_ANNOUNCEMENTS entries", async () => {
    const { announce, getAnnouncements, MAX_ANNOUNCEMENTS } = await load();
    const total = MAX_ANNOUNCEMENTS + 3;

    for (let i = 1; i <= total; i++) announce(`message ${i}`);

    const texts = getAnnouncements().map((entry) => entry.text);
    expect(texts).toHaveLength(MAX_ANNOUNCEMENTS);
    expect(texts[0]).toBe("message 4");
    expect(texts[texts.length - 1]).toBe(`message ${total}`);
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
