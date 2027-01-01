import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import type { CardData } from "../../types/card";
import { useShake } from "../../hooks/useShake";
import { playSound } from "../../utils/sounds";
import { describeCard } from "../../utils/describeCard";
import CardManaBadge from "../CardManaBadge/CardManaBadge";
import CardArt from "../CardArt/CardArt";
import CardContent from "../CardContent/CardContent";
import CardStat from "../CardStat/CardStat";
import KeyHint from "../KeyHint/KeyHint";
import styles from "./Card.module.css";

const DRAG_THRESHOLD_PX = 8;
const supportsDrag = window.matchMedia("(pointer: fine)").matches;
// touch devices use tap-to-select/tap-to-place instead;
// dragging would conflict with horizontal hand scrolling

interface CardProps {
  card: CardData;
  selected?: boolean;
  affordable?: boolean;
  canPlace?: boolean;
  handPosition?: number; // 1-based position in the hand; the same number selects the card from the keyboard
  // returns false when the game turned the action down, which makes the card shake
  // what a keyboard shortcut asks to shake: the card's instanceId
  shakeTarget?: string;
  onSelect?: () => boolean | undefined;
  onDrop?: (slotIndex: number) => void;
  onDropMissed?: () => void;
  style?: CSSProperties;
}

function Card({
  card,
  selected = false,
  affordable = true,
  canPlace = true,
  handPosition,
  shakeTarget,
  onSelect,
  onDrop,
  onDropMissed,
  style,
}: CardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const suppressClickRef = useRef(false);
  const dragState = useRef({
    startX: 0,
    startY: 0,
    active: false,
    dragging: false,
    dropTarget: null as HTMLElement | null,
  });
  const [isDragging, setIsDragging] = useState(false);
  const { shaking, shake, onAnimationEnd } = useShake(shakeTarget);

// a drop plays whichever card is selected, so no other input may act mid-drag;
// capture on window runs before the shortcuts and before any element's own handlers
  useEffect(() => {
    if (!isDragging) return;

    const swallow = (event: Event) => {
      const { key, ctrlKey, metaKey, altKey } = event as globalThis.KeyboardEvent;
      // browser keys stay: modifier combos (e.g. Ctrl+R) and function keys (e.g. F5)
      if (event.type === "keydown" && (ctrlKey || metaKey || altKey || /^F\d+$/.test(key))) return;
      event.preventDefault();
      event.stopPropagation();
    };
    const types = ["keydown", "pointerdown", "click"];
    types.forEach((type) => window.addEventListener(type, swallow, true));
    return () => types.forEach((type) => window.removeEventListener(type, swallow, true));
  }, [isDragging]);

  const endDrag = () => {
    cardRef.current?.style.removeProperty("transform");
    setIsDragging(false);
    dragState.current.dropTarget?.removeAttribute("data-drop-active");
    dragState.current = { startX: 0, startY: 0, active: false, dragging: false, dropTarget: null };
  };

  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    if (!supportsDrag) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;

    dragState.current.startX = event.clientX;
    dragState.current.startY = event.clientY;
    dragState.current.active = true;
    // keeps pointermove/pointerup targeting this card even if the cursor
    // moves over other elements (e.g. a board slot) mid-gesture
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    const state = dragState.current;
    if (!state.active) return;

    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;

    if (!state.dragging) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
      if (!affordable || !canPlace) return;

      state.dragging = true;
      setIsDragging(true);
      // SELECT_CARD toggles, so calling it on a selected card would deselect it and block the drop;
      // flushed at once, because a quick flick can drop before React has rendered the selection
      if (!selected) flushSync(() => onSelect?.());
    }

    if (cardRef.current) {
      cardRef.current.style.transform = `translate(${dx}px, ${dy}px)`;
    }

    // pointer capture keeps event.target on the card, so look up the element
    // under the cursor manually; update the highlight only when the target changes
    const target =
      document
        .elementFromPoint(event.clientX, event.clientY)
        ?.closest<HTMLElement>('[data-drop-target="true"]') ?? null;

    if (target !== state.dropTarget) {
      state.dropTarget?.removeAttribute("data-drop-active");
      target?.setAttribute("data-drop-active", "true");
      state.dropTarget = target;
    }
  };

  const handlePointerUp = () => {
    const state = dragState.current;
    if (!state.dragging) {
      state.active = false;
      return; // plain click - onClick takes over
    }

    const dropTarget = state.dropTarget;
    endDrag();

    // the browser still fires a click after this gesture despite the movement;
    // suppress it so it doesn't immediately toggle the card back off via onSelect
    suppressClickRef.current = true;

    const slotIndex = dropTarget?.dataset.slotIndex;
    if (slotIndex !== undefined) {
      onDrop?.(Number(slotIndex));
    } else {
      // not over a free slot; an occupied slot is no drop target either
      onDropMissed?.();
      shake();
    }
  };

  const select = () => {
    if (onSelect?.() === false) shake();
  };

  const handleClick = () => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    select();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault(); // also stops a repeated Space from scrolling the page
      if (!event.repeat) select();
    }
  };

  const classNames = [
    styles.card,
    selected && styles.selected,
    !affordable && styles.unaffordable,
    isDragging && styles.dragging,
    shaking && styles.shake,
  ]
    .filter(Boolean)
    .join(" ");

  const handlePointerEnter = (event: PointerEvent<HTMLElement>) => {
    if (!selected && event.pointerType === "mouse") playSound("cardPreview");
  };

  return (
    <div
      ref={cardRef}
      className={classNames}
      style={style}
      tabIndex={0}
      role="button"
      aria-label={`${describeCard(card)}${affordable ? "" : ", not enough mana to play"}`}
      aria-pressed={selected}
      aria-disabled={!affordable || undefined}
      aria-keyshortcuts={handPosition === undefined ? undefined : String(handPosition)}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={endDrag}
      // without this a lost capture would leave the drag, and the input block with it, on for good;
      // the target check skips the bubbled event from a child's implicit touch capture
      onLostPointerCapture={(event) => {
        if (event.target === event.currentTarget) endDrag();
      }}
      onPointerEnter={handlePointerEnter}
      onAnimationEnd={onAnimationEnd}
    >
      <CardManaBadge mana={card.mana} />
      <CardArt icon={card.id} />
      <CardContent name={card.name} description={card.description} />
      <CardStat type={card.type} value={card.stat} />

      {handPosition !== undefined && (
        // a selected card is played with S, so the hint switches from "which key selects" to "which key plays"
        <KeyHint keys={selected ? "S" : String(handPosition)} className={styles.keyHint} />
      )}
    </div>
  );
}

export default Card;
