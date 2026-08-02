import { Card, Rank, rankValue } from './types';

/**
 * Hi-Lo card counting values: 2–6 are +1, 7–9 are 0, tens and aces are -1.
 */
export const hiLoValue = (rank: Rank): number => {
	if (rank === 'A') return -1;
	const value = rankValue(rank);
	if (value >= 10) return -1;
	if (value <= 6) return 1;
	return 0;
};

export const runningCount = (cards: Card[]): number =>
	cards.reduce((count, card) => count + hiLoValue(card.rank), 0);

/**
 * True count = running count / decks remaining (rounded to one decimal).
 */
export const trueCount = (running: number, cardsRemaining: number): number => {
	const decksRemaining = Math.max(cardsRemaining / 52, 0.5);
	return Math.round((running / decksRemaining) * 10) / 10;
};
