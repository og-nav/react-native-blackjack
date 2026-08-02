import { Card, rankValue } from './types';

export interface HandValue {
	/** Best total ≤ 21 when possible, otherwise the minimum (busted) total. */
	total: number;
	/** True when an ace is currently counted as 11. */
	soft: boolean;
}

export const handValue = (cards: Card[]): HandValue => {
	let total = 0;
	let aces = 0;
	for (const card of cards) {
		total += rankValue(card.rank);
		if (card.rank === 'A') aces++;
	}
	// Demote aces from 11 to 1 until we're under 22 (or run out of aces).
	while (total > 21 && aces > 0) {
		total -= 10;
		aces--;
	}
	return { total, soft: aces > 0 };
};

export const isBust = (cards: Card[]) => handValue(cards).total > 21;

/** A natural: exactly two cards totalling 21. */
export const isBlackjack = (cards: Card[]) =>
	cards.length === 2 && handValue(cards).total === 21;

/** Display string like "17" or "Soft 17". */
export const handLabel = (cards: Card[]): string => {
	const { total, soft } = handValue(cards);
	if (isBlackjack(cards)) return 'Blackjack!';
	if (total > 21) return `Bust (${total})`;
	return soft ? `Soft ${total}` : `${total}`;
};
