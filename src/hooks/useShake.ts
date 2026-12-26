import { useState, useSyncExternalStore } from "react";
import type { AnimationEvent } from "react";
import { getLatestShakeRequest, subscribeToShakeRequests } from "../utils/shakeRequests";

// a one-shot shake for a rejected interaction; the CSS decides how it looks, this decides when it
// runs and when it is over. A click handler calls shake() itself; a keyboard shortcut has no click,
// so the element that was meant (target) shakes when a request for it arrives
export function useShake(target?: string) {
  const [shaking, setShaking] = useState(false);
  const request = useSyncExternalStore(subscribeToShakeRequests, getLatestShakeRequest);
  // a request made before this element appeared is not its business
  const [handledId, setHandledId] = useState(request?.id ?? 0);

  if (request !== null && request.id !== handledId) {
    setHandledId(request.id);
    if (request.target === target) setShaking(true);
  }

  return {
    shaking,
    // while it is already shaking there is nothing to restart, the running shake is enough
    shake: () => setShaking(true),
    // CSS modules keep the keyframes name inside the generated one; other animations (the entrance
    // of a card, the glow on a board card) bubble up here too and must not end the shake
    onAnimationEnd: (event: AnimationEvent) => {
      if (event.animationName.includes("shake")) setShaking(false);
    },
  };
}
