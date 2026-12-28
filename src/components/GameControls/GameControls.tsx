import styles from "./GameControls.module.css";
import KeyHint from "../KeyHint/KeyHint";
import { ignoreHeldEnter } from "../../utils/ignoreHeldEnter";
import { useShake } from "../../hooks/useShake";
import { DRAW_BUTTON_TARGET, END_TURN_BUTTON_TARGET } from "../../utils/shakeRequests";

interface GameControlsProps {
  drawCost: number;
  canDraw: boolean;
  canEndTurn: boolean;
  soundMuted: boolean;
  shortcutsEnabled: boolean;
  // return false when the game turned the action down, which makes the button shake
  onDrawCard?: () => boolean | undefined;
  onEndTurn?: () => boolean | undefined;
  onToggleSound?: () => void;
}

function GameControls({
  drawCost,
  canDraw,
  canEndTurn,
  soundMuted,
  shortcutsEnabled,
  onDrawCard,
  onEndTurn,
  onToggleSound,
}: GameControlsProps) {
  const drawShake = useShake(DRAW_BUTTON_TARGET);
  const endTurnShake = useShake(END_TURN_BUTTON_TARGET);

  return (
    <div className={styles.controls} role="group" aria-label="Game controls">
      <button
        type="button"
        className={styles.soundToggle}
        onClick={onToggleSound}
        aria-label="Mute sound effects"
        aria-pressed={soundMuted}
        aria-keyshortcuts={shortcutsEnabled ? "M" : undefined}
      >
        <svg className={styles.soundIcon} viewBox="0 0 24 24" aria-hidden="true">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          {soundMuted ? (
            <>
              <line x1="23" y1="9" x2="17" y2="15" />
              <line x1="17" y1="9" x2="23" y2="15" />
            </>
          ) : (
            <>
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </>
          )}
        </svg>

        {shortcutsEnabled && <KeyHint keys="M" className={styles.keyHint} />}
      </button>
      <button
        type="button"
        className={[styles.button, styles.draw, drawShake.shaking && styles.shake].filter(Boolean).join(" ")}
        onClick={() => {
          if (onDrawCard?.() === false) drawShake.shake();
        }}
        onAnimationEnd={drawShake.onAnimationEnd}
        onKeyDown={ignoreHeldEnter}
        aria-disabled={!canDraw || undefined}
        aria-label={`Draw Card, costs ${drawCost} mana`}
        aria-keyshortcuts={shortcutsEnabled ? "D" : undefined}
      >
        <span className={styles.manaBadge} aria-hidden="true">
          {drawCost}
        </span>
        Draw Card
        {shortcutsEnabled && <KeyHint keys="D" className={styles.keyHint} />}
      </button>
      <button
        type="button"
        className={[styles.button, styles.endTurn, endTurnShake.shaking && styles.shake].filter(Boolean).join(" ")}
        onClick={() => {
          if (onEndTurn?.() === false) endTurnShake.shake();
        }}
        onAnimationEnd={endTurnShake.onAnimationEnd}
        onKeyDown={ignoreHeldEnter}
        aria-disabled={!canEndTurn || undefined}
        aria-keyshortcuts={shortcutsEnabled ? "E" : undefined}
      >
        End Turn
        {shortcutsEnabled && <KeyHint keys="E" className={styles.keyHint} />}
      </button>
    </div>
  );
}

export default GameControls;