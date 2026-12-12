import { useState } from "react";
import type { AnimationEvent } from "react";

// a one-shot shake for a rejected interaction; the CSS decides how it looks, this decides when it
// runs and when it is over
export function useShake() {
  const [shaking, setShaking] = useState(false);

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
