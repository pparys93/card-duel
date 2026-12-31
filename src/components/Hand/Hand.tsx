import type { HandCard } from "../../types/card";
import Card from "../Card/Card";
import { getCardFanTransform } from "../../utils/getCardFanTransform";
import styles from "./Hand.module.css";

interface HandProps {
  cards: HandCard[];
  selectedInstanceId: string | null;
  playerMana: number;
  canPlace: boolean;
  shortcutsEnabled: boolean;
  onSelectCard?: (instanceId: string) => boolean | undefined;
  onDropCard?: (slotIndex: number) => void;
  onDropMissed?: () => void;
}

function Hand({
  cards,
  selectedInstanceId,
  playerMana,
  canPlace,
  shortcutsEnabled,
  onSelectCard,
  onDropCard,
  onDropMissed,
}: HandProps) {
  const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;

  return (
    <div className={styles.hand} role="group" aria-label="Player hand">
      {cards.map((card, index) => (
        <Card
          key={card.instanceId}
          card={card}
          style={isTouchDevice ? undefined : getCardFanTransform(index, cards.length)}
          selected={selectedInstanceId === card.instanceId}
          affordable={card.mana <= playerMana}
          canPlace={canPlace}
          handPosition={shortcutsEnabled ? index + 1 : undefined}
          shakeTarget={card.instanceId}
          onSelect={() => onSelectCard?.(card.instanceId)}
          onDrop={onDropCard}
          onDropMissed={onDropMissed}
        />
      ))}
    </div>
  );
}

export default Hand;
