import { Card, rankValue } from './types';
import { handValue, isBlackjack, isBust } from './hand';

export type Phase = 'player' | 'dealer' | 'settled';

export type Outcome = 'blackjack' | 'win' | 'push' | 'lose';

export interface PlayerHand {
	cards: Card[];
	bet: number;
	doubled: boolean;
	stood: boolean;
	/** Split aces receive exactly one card and can't act again. */
	fromSplitAces: boolean;
	/** True for any hand created by splitting (a 21 here is not a natural). */
	fromSplit: boolean;
}

export interface HandResult {
	outcome: Outcome;
	/** Amount returned to the player (bet + winnings; 0 on a loss). */
	payout: number;
}

export interface Round {
	shoe: Card[];
	dealerCards: Card[];
	hands: PlayerHand[];
	/** Index of the hand currently acting (valid during 'player' phase). */
	activeHand: number;
	phase: Phase;
	results: HandResult[];
}

const MAX_HANDS = 4;

const draw = (shoe: Card[]): [Card, Card[]] => {
	if (shoe.length === 0) throw new Error('Shoe is empty');
	const remaining = [...shoe];
	const card = remaining.pop()!;
	return [card, remaining];
};

const newHand = (cards: Card[], bet: number): PlayerHand => ({
	cards,
	bet,
	doubled: false,
	stood: false,
	fromSplitAces: false,
	fromSplit: false,
});

const handDone = (hand: PlayerHand): boolean =>
	hand.stood ||
	hand.doubled ||
	hand.fromSplitAces ||
	isBust(hand.cards) ||
	handValue(hand.cards).total === 21;

/** Deal a fresh round. Settles immediately if anyone has blackjack. */
export const startRound = (shoe: Card[], bet: number): Round => {
	let rest = shoe;
	let card: Card;
	const player: Card[] = [];
	const dealer: Card[] = [];

	[card, rest] = draw(rest);
	player.push(card);
	[card, rest] = draw(rest);
	dealer.push(card);
	[card, rest] = draw(rest);
	player.push(card);
	[card, rest] = draw(rest);
	dealer.push(card);

	const round: Round = {
		shoe: rest,
		dealerCards: dealer,
		hands: [newHand(player, bet)],
		activeHand: 0,
		phase: 'player',
		results: [],
	};

	if (isBlackjack(player) || isBlackjack(dealer)) {
		return settle({ ...round, phase: 'dealer' });
	}
	return round;
};

const activeHandOf = (round: Round): PlayerHand => {
	if (round.phase !== 'player') throw new Error('Not in player phase');
	return round.hands[round.activeHand];
};

/** Move to the next unfinished hand, or run the dealer and settle. */
const advance = (round: Round): Round => {
	for (let i = round.activeHand; i < round.hands.length; i++) {
		if (!handDone(round.hands[i])) {
			return { ...round, activeHand: i };
		}
	}
	return settle(playDealer({ ...round, phase: 'dealer' }));
};

export const hit = (round: Round): Round => {
	const hand = activeHandOf(round);
	const [card, shoe] = draw(round.shoe);
	const hands = [...round.hands];
	hands[round.activeHand] = { ...hand, cards: [...hand.cards, card] };
	return advance({ ...round, shoe, hands });
};

export const stand = (round: Round): Round => {
	const hand = activeHandOf(round);
	const hands = [...round.hands];
	hands[round.activeHand] = { ...hand, stood: true };
	return advance({ ...round, hands });
};

export const canDouble = (round: Round): boolean =>
	round.phase === 'player' &&
	activeHandOf(round).cards.length === 2 &&
	!activeHandOf(round).fromSplitAces;

/** Double the bet, take exactly one card, and end the hand. */
export const doubleDown = (round: Round): Round => {
	if (!canDouble(round)) throw new Error('Cannot double');
	const hand = activeHandOf(round);
	const [card, shoe] = draw(round.shoe);
	const hands = [...round.hands];
	hands[round.activeHand] = {
		...hand,
		cards: [...hand.cards, card],
		bet: hand.bet * 2,
		doubled: true,
	};
	return advance({ ...round, shoe, hands });
};

export const canSplit = (round: Round): boolean => {
	if (round.phase !== 'player') return false;
	const hand = activeHandOf(round);
	return (
		hand.cards.length === 2 &&
		rankValue(hand.cards[0].rank) === rankValue(hand.cards[1].rank) &&
		!hand.fromSplitAces &&
		round.hands.length < MAX_HANDS
	);
};

/** Split into two hands, dealing one new card to each. */
export const split = (round: Round): Round => {
	if (!canSplit(round)) throw new Error('Cannot split');
	const hand = activeHandOf(round);
	const splittingAces = hand.cards[0].rank === 'A';

	let shoe = round.shoe;
	let card: Card;
	const firstCards = [hand.cards[0]];
	const secondCards = [hand.cards[1]];
	[card, shoe] = draw(shoe);
	firstCards.push(card);
	[card, shoe] = draw(shoe);
	secondCards.push(card);

	const makeHand = (cards: Card[]): PlayerHand => ({
		cards,
		bet: hand.bet,
		doubled: false,
		stood: false,
		fromSplitAces: splittingAces,
		fromSplit: true,
	});

	const hands = [...round.hands];
	hands.splice(round.activeHand, 1, makeHand(firstCards), makeHand(secondCards));
	return advance({ ...round, shoe, hands });
};

/** Dealer draws to 17+ (stands on soft 17). Skipped if every hand busted. */
const playDealer = (round: Round): Round => {
	const everyHandBusted = round.hands.every((h) => isBust(h.cards));
	if (everyHandBusted) return round;

	let shoe = round.shoe;
	const dealerCards = [...round.dealerCards];
	while (handValue(dealerCards).total < 17) {
		let card: Card;
		[card, shoe] = draw(shoe);
		dealerCards.push(card);
	}
	return { ...round, shoe, dealerCards };
};

const settleHand = (hand: PlayerHand, dealerCards: Card[]): HandResult => {
	const player = handValue(hand.cards).total;
	const dealer = handValue(dealerCards).total;
	const playerNatural = isBlackjack(hand.cards) && !hand.fromSplit;
	const dealerNatural = isBlackjack(dealerCards);

	if (playerNatural && dealerNatural) return { outcome: 'push', payout: hand.bet };
	if (playerNatural)
		return { outcome: 'blackjack', payout: hand.bet + hand.bet * 1.5 };
	if (dealerNatural) return { outcome: 'lose', payout: 0 };
	if (player > 21) return { outcome: 'lose', payout: 0 };
	if (dealer > 21 || player > dealer)
		return { outcome: 'win', payout: hand.bet * 2 };
	if (player === dealer) return { outcome: 'push', payout: hand.bet };
	return { outcome: 'lose', payout: 0 };
};

const settle = (round: Round): Round => ({
	...round,
	phase: 'settled',
	results: round.hands.map((hand) => settleHand(hand, round.dealerCards)),
});

/** Total amount staked this round (after doubles/splits). */
export const totalStaked = (round: Round): number =>
	round.hands.reduce((sum, hand) => sum + hand.bet, 0);

/** Total returned to the player across all hands (only valid once settled). */
export const totalPayout = (round: Round): number =>
	round.results.reduce((sum, result) => sum + result.payout, 0);
