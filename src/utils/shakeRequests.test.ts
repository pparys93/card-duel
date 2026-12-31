import { describe, expect, it, vi } from "vitest";

// the module keeps its request at module level, so every test loads a fresh copy
async function load() {
  vi.resetModules();
  return import("./shakeRequests");
}

describe("shakeRequests", () => {
  it("starts without a request", async () => {
    const { getLatestShakeRequest } = await load();
    expect(getLatestShakeRequest()).toBeNull();
  });

  it("keeps the latest request, with its target", async () => {
    const { getLatestShakeRequest, requestShake } = await load();

    requestShake("card-a");
    requestShake("card-b");

    expect(getLatestShakeRequest()?.target).toBe("card-b");
  });

  // pressing a rejected key twice must shake the same element twice
  it("makes a new request each time, also for the same target", async () => {
    const { getLatestShakeRequest, requestShake } = await load();

    requestShake("card-a");
    const first = getLatestShakeRequest();
    requestShake("card-a");
    const second = getLatestShakeRequest();

    expect(second).not.toBe(first);
    expect(second?.id).not.toBe(first?.id);
  });

  it("returns the same request object until the next request (stable snapshot)", async () => {
    const { getLatestShakeRequest, requestShake } = await load();
    requestShake("card-a");

    expect(getLatestShakeRequest()).toBe(getLatestShakeRequest());
  });

  it("notifies subscribers once per request", async () => {
    const { requestShake, subscribeToShakeRequests } = await load();
    const listener = vi.fn();
    subscribeToShakeRequests(listener);

    requestShake("card-a");
    requestShake("card-b");

    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("stops notifying after unsubscribing", async () => {
    const { requestShake, subscribeToShakeRequests } = await load();
    const listener = vi.fn();
    const unsubscribe = subscribeToShakeRequests(listener);

    unsubscribe();
    requestShake("card-a");

    expect(listener).not.toHaveBeenCalled();
  });

  it("gives the two buttons different targets", async () => {
    const { DRAW_BUTTON_TARGET, END_TURN_BUTTON_TARGET } = await load();
    expect(DRAW_BUTTON_TARGET).not.toBe(END_TURN_BUTTON_TARGET);
  });
});
