export const SUITS = ['C', 'D', 'H', 'S'] as const;
export const RANKS = [
	'A',
	'2',
	'3',
	'4',
	'5',
	'6',
	'7',
	'8',
	'9',
	'T',
	'J',
	'Q',
	'K',
] as const;

export type Suit = (typeof SUITS)[number];
export type Rank = (typeof RANKS)[number];

export interface Card {
	rank: Rank;
	suit: Suit;
}

/** Two-character code like "AS" or "TD", matching the card image filenames. */
export const cardCode = (card: Card) => `${card.rank}${card.suit}`;

const TEN_RANKS: Rank[] = ['T', 'J', 'Q', 'K'];

/** Blackjack value of a rank; aces count as 11 here (softness handled in hand.ts). */
export const rankValue = (rank: Rank): number => {
	if (rank === 'A') return 11;
	if (TEN_RANKS.includes(rank)) return 10;
	return parseInt(rank, 10);
};

/** Human-readable rank name, for feedback messages. */
export const rankName = (rank: Rank): string => {
	switch (rank) {
		case 'A':
			return 'Ace';
		case 'T':
			return '10';
		case 'J':
			return 'Jack';
		case 'Q':
			return 'Queen';
		case 'K':
			return 'King';
		default:
			return rank;
	}
};
