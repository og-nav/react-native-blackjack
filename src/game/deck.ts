import { Card, RANKS, SUITS } from './types';

/** Build an unshuffled shoe of `numDecks` 52-card decks. */
export const createShoe = (numDecks: number): Card[] => {
	const shoe: Card[] = [];
	for (let d = 0; d < numDecks; d++) {
		for (const suit of SUITS) {
			for (const rank of RANKS) {
				shoe.push({ rank, suit });
			}
		}
	}
	return shoe;
};

/** Fisher–Yates shuffle; returns a new array. */
export const shuffle = <T>(items: T[], random: () => number = Math.random): T[] => {
	const result = [...items];
	for (let i = result.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[result[i], result[j]] = [result[j], result[i]];
	}
	return result;
};

export const createShuffledShoe = (numDecks: number): Card[] =>
	shuffle(createShoe(numDecks));
