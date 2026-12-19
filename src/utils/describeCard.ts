import type { CardData } from "../types/card";

// the card's accessible name (Card.tsx) and the drawn-card sentence (events.ts) share this wording
export function describeCard(card: CardData): string {
  return `${card.name}, ${card.mana} mana, ${card.type === "attack" ? "Attack" : "Heal"} ${card.stat}`;
}
