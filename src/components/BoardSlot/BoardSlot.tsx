import type { CardData } from "../../types/card";
import { useShake } from "../../hooks/useShake";
import BoardCard from "../BoardCard/BoardCard";
import { ignoreHeldEnter } from "../../utils/ignoreHeldEnter";
import styles from "./BoardSlot.module.css";

interface BoardSlotProps {
  variant: "enemy" | "player";
  label: string;
  card?: CardData;
  index?: number;
  highlighted?: boolean;
  // returns false when the game turned the action down, which makes the slot shake
  onPlace?: () => boolean | undefined;
}

function BoardSlot({ variant, label, card, index, highlighted = false, onPlace }: BoardSlotProps) {
  const { shaking, shake, onAnimationEnd } = useShake();

  const className = [
    styles.slot,
    variant === "enemy" && styles.inactive,
    card && styles.occupied,
    highlighted && !card && styles.highlighted,
    shaking && styles.shake,
  ]
    .filter(Boolean)
    .join(" ");

  const content = card ? <BoardCard card={card} /> : null;

  if (variant === "enemy") {
    return (
      <div className={className}>
        {content}
      </div>
    );
  }

  return (
    <button
      type="button"
      className={className}
      aria-label={card ? `${label}, occupied by ${card.name}` : label}
      onClick={() => {
        if (onPlace?.() === false) shake();
      }}
      onAnimationEnd={onAnimationEnd}
      onKeyDown={ignoreHeldEnter}
      aria-disabled={card ? true : undefined}
      data-slot-index={index}
      data-drop-target={card ? undefined : "true"}
    >
      {content}
    </button>
  );
}

export default BoardSlot;
