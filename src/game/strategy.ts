import { Card, Rank, rankValue } from './types';
import { handValue } from './hand';

export type Action = 'hit' | 'stand' | 'double' | 'split';
export type ChartCell = 'H' | 'S' | 'D' | 'SP';

export const ACTION_LABELS: Record<Action, string> = {
	hit: 'Hit',
	stand: 'Stand',
	double: 'Double Down',
	split: 'Split',
};

/**
 * Multi-deck basic strategy (dealer stands on soft 17, double after split
 * allowed). Dealer columns are 2,3,4,5,6,7,8,9,10,A.
 */
export const DEALER_COLUMNS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'A'];

export interface ChartRow {
	label: string;
	cells: ChartCell[];
}

// prettier-ignore
export const HARD_CHART: ChartRow[] = [
	{ label: '17+',  cells: ['S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S'] },
	{ label: '16',   cells: ['S', 'S', 'S', 'S', 'S', 'H', 'H', 'H', 'H', 'H'] },
	{ label: '15',   cells: ['S', 'S', 'S', 'S', 'S', 'H', 'H', 'H', 'H', 'H'] },
	{ label: '14',   cells: ['S', 'S', 'S', 'S', 'S', 'H', 'H', 'H', 'H', 'H'] },
	{ label: '13',   cells: ['S', 'S', 'S', 'S', 'S', 'H', 'H', 'H', 'H', 'H'] },
	{ label: '12',   cells: ['H', 'H', 'S', 'S', 'S', 'H', 'H', 'H', 'H', 'H'] },
	{ label: '11',   cells: ['D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'H'] },
	{ label: '10',   cells: ['D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'H', 'H'] },
	{ label: '9',    cells: ['H', 'D', 'D', 'D', 'D', 'H', 'H', 'H', 'H', 'H'] },
	{ label: '5–8',  cells: ['H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H', 'H'] },
];

// prettier-ignore
export const SOFT_CHART: ChartRow[] = [
	{ label: 'A,8–9', cells: ['S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S'] },
	{ label: 'A,7',   cells: ['S', 'D', 'D', 'D', 'D', 'S', 'S', 'H', 'H', 'H'] },
	{ label: 'A,6',   cells: ['H', 'D', 'D', 'D', 'D', 'H', 'H', 'H', 'H', 'H'] },
	{ label: 'A,5',   cells: ['H', 'H', 'D', 'D', 'D', 'H', 'H', 'H', 'H', 'H'] },
	{ label: 'A,4',   cells: ['H', 'H', 'D', 'D', 'D', 'H', 'H', 'H', 'H', 'H'] },
	{ label: 'A,3',   cells: ['H', 'H', 'H', 'D', 'D', 'H', 'H', 'H', 'H', 'H'] },
	{ label: 'A,2',   cells: ['H', 'H', 'H', 'D', 'D', 'H', 'H', 'H', 'H', 'H'] },
];

// prettier-ignore
export const PAIR_CHART: ChartRow[] = [
	{ label: 'A,A',   cells: ['SP', 'SP', 'SP', 'SP', 'SP', 'SP', 'SP', 'SP', 'SP', 'SP'] },
	{ label: '10,10', cells: ['S',  'S',  'S',  'S',  'S',  'S',  'S',  'S',  'S',  'S'] },
	{ label: '9,9',   cells: ['SP', 'SP', 'SP', 'SP', 'SP', 'S',  'SP', 'SP', 'S',  'S'] },
	{ label: '8,8',   cells: ['SP', 'SP', 'SP', 'SP', 'SP', 'SP', 'SP', 'SP', 'SP', 'SP'] },
	{ label: '7,7',   cells: ['SP', 'SP', 'SP', 'SP', 'SP', 'SP', 'H',  'H',  'H',  'H'] },
	{ label: '6,6',   cells: ['SP', 'SP', 'SP', 'SP', 'SP', 'H',  'H',  'H',  'H',  'H'] },
	{ label: '5,5',   cells: ['D',  'D',  'D',  'D',  'D',  'D',  'D',  'D',  'H',  'H'] },
	{ label: '4,4',   cells: ['H',  'H',  'H',  'SP', 'SP', 'H',  'H',  'H',  'H',  'H'] },
	{ label: '3,3',   cells: ['SP', 'SP', 'SP', 'SP', 'SP', 'SP', 'H',  'H',  'H',  'H'] },
	{ label: '2,2',   cells: ['SP', 'SP', 'SP', 'SP', 'SP', 'SP', 'H',  'H',  'H',  'H'] },
];

/** Column index for a dealer upcard: 2..9 → 0..7, ten-value → 8, ace → 9. */
const dealerIndex = (upcard: Card): number => {
	if (upcard.rank === 'A') return 9;
	const value = rankValue(upcard.rank);
	return value === 10 ? 8 : value - 2;
};

const isPair = (cards: Card[]) =>
	cards.length === 2 && rankValue(cards[0].rank) === rankValue(cards[1].rank);

/** Row-label rank used for the pair chart ("A", "10", "9", ...). */
const pairLabel = (rank: Rank): string => {
	if (rank === 'A') return 'A';
	const value = rankValue(rank);
	return value === 11 ? 'A' : `${value}`;
};

const lookupPair = (rank: Rank, col: number): ChartCell => {
	const label = `${pairLabel(rank)},${pairLabel(rank)}`;
	const row = PAIR_CHART.find((r) => r.label === label)!;
	return row.cells[col];
};

const lookupSoft = (total: number, col: number): ChartCell => {
	// Soft total = 11 + kicker; A,8 is soft 19, A,2 is soft 13.
	if (total >= 19) return SOFT_CHART[0].cells[col];
	const kicker = total - 11;
	const row = SOFT_CHART.find((r) => r.label === `A,${kicker}`)!;
	return row.cells[col];
};

const lookupHard = (total: number, col: number): ChartCell => {
	if (total >= 17) return HARD_CHART[0].cells[col];
	if (total <= 8) return 'H';
	const row = HARD_CHART.find((r) => r.label === `${total}`)!;
	return row.cells[col];
};

export interface StrategyOptions {
	canDouble?: boolean;
	canSplit?: boolean;
}

export interface StrategyResult {
	action: Action;
	/** Short explanation of why this is the right play. */
	reason: string;
}

const cellToAction = (
	cell: ChartCell,
	fallback: { total: number; soft: boolean },
	opts: Required<StrategyOptions>
): Action => {
	switch (cell) {
		case 'S':
			return 'stand';
		case 'H':
			return 'hit';
		case 'SP':
			return opts.canSplit ? 'split' : 'hit';
		case 'D':
			if (opts.canDouble) return 'double';
			// Can't double (3+ cards or after split restrictions): soft 18
			// stands, everything else hits.
			return fallback.soft && fallback.total === 18 ? 'stand' : 'hit';
	}
};

const explain = (action: Action, cards: Card[], upcard: Card): string => {
	const { total, soft } = handValue(cards);
	const up = upcard.rank === 'A' ? 'an Ace' : `a ${rankValue(upcard.rank)}`;
	const dealerWeak = upcard.rank !== 'A' && rankValue(upcard.rank) <= 6;

	switch (action) {
		case 'split':
			if (cards[0].rank === 'A')
				return 'Always split Aces — two chances to make 21 beat one soft 12.';
			if (rankValue(cards[0].rank) === 8)
				return 'Always split 8s — 16 is the worst hand, two 8s are a fresh start.';
			return dealerWeak
				? `The dealer's ${up} is weak, so make two hands and get more money on the table.`
				: 'Splitting gives two playable hands instead of one poor total.';
		case 'double':
			return soft
				? `Soft ${total} vs ${up}: you can't bust and the dealer is likely to — bet more.`
				: `${total} vs ${up} is a strong spot to draw one card with double the bet.`;
		case 'stand':
			if (soft || total >= 17)
				return `${soft ? 'Soft ' : ''}${total} is strong enough — taking a card risks ruining it.`;
			return `With ${total} vs ${up}, the dealer is likely to bust — don't risk busting first.`;
		case 'hit':
			if (total >= 12)
				return `The dealer's ${up} is strong, so ${total} won't win on its own — you have to improve.`;
			return `${soft ? 'Soft ' : ''}${total} can't bust with one card — always take it.`;
	}
};

/**
 * Correct basic-strategy play for any player hand vs a dealer upcard.
 * Works for 2-card hands (trainer) and multi-card hands (in-game hints).
 */
export const basicStrategy = (
	playerCards: Card[],
	dealerUpcard: Card,
	options: StrategyOptions = {}
): StrategyResult => {
	const opts = {
		canDouble: options.canDouble ?? playerCards.length === 2,
		canSplit: options.canSplit ?? isPair(playerCards),
	};
	const col = dealerIndex(dealerUpcard);
	const { total, soft } = handValue(playerCards);

	let cell: ChartCell;
	if (isPair(playerCards) && opts.canSplit) {
		cell = lookupPair(playerCards[0].rank, col);
	} else if (soft) {
		cell = lookupSoft(total, col);
	} else {
		cell = lookupHard(total, col);
	}

	const action = cellToAction(cell, { total, soft }, opts);
	return { action, reason: explain(action, playerCards, dealerUpcard) };
};
