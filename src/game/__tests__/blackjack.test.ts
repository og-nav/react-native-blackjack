import {
	Round,
	canDouble,
	canSplit,
	doubleDown,
	hit,
	split,
	stand,
	startRound,
	totalPayout,
	totalStaked,
} from '../blackjack';
import { Card, Rank, Suit } from '../types';

const c = (code: string): Card => ({
	rank: code[0] as Rank,
	suit: code[1] as Suit,
});

/**
 * Build a shoe from cards listed in DEAL ORDER (first card listed is the
 * first card dealt). Deal order for a round: player, dealer, player, dealer,
 * then any hit/split/dealer draws.
 */
const shoeInDealOrder = (...codes: string[]): Card[] =>
	codes.map(c).reverse();

const BET = 10;

describe('startRound', () => {
	it('deals two cards each and enters the player phase', () => {
		const round = startRound(shoeInDealOrder('5C', '9D', '7H', '8S'), BET);
		expect(round.phase).toBe('player');
		expect(round.hands[0].cards).toEqual([c('5C'), c('7H')]);
		expect(round.dealerCards).toEqual([c('9D'), c('8S')]);
		expect(round.shoe).toHaveLength(0);
	});

	it('pays 3:2 immediately on a player natural', () => {
		const round = startRound(shoeInDealOrder('AS', '5D', 'KH', '9C'), BET);
		expect(round.phase).toBe('settled');
		expect(round.results[0].outcome).toBe('blackjack');
		expect(round.results[0].payout).toBe(25);
		expect(round.dealerCards).toHaveLength(2); // dealer never draws
	});

	it('pushes when both have naturals', () => {
		const round = startRound(shoeInDealOrder('AS', 'AD', 'KH', 'QC'), BET);
		expect(round.phase).toBe('settled');
		expect(round.results[0]).toEqual({ outcome: 'push', payout: BET });
	});

	it('loses to a dealer natural', () => {
		const round = startRound(shoeInDealOrder('TS', 'AD', '9H', 'QC'), BET);
		expect(round.phase).toBe('settled');
		expect(round.results[0]).toEqual({ outcome: 'lose', payout: 0 });
	});
});

describe('hit / stand', () => {
	it('busting loses without the dealer drawing', () => {
		let round = startRound(
			shoeInDealOrder('KH', '9C', '6D', '9H', 'TS'),
			BET
		);
		round = hit(round); // 16 + 10 = 26, bust
		expect(round.phase).toBe('settled');
		expect(round.results[0].outcome).toBe('lose');
		expect(round.dealerCards).toHaveLength(2);
	});

	it('wins when the dealer busts', () => {
		let round = startRound(
			shoeInDealOrder('KH', '9C', 'QD', '7H', 'TS'),
			BET
		);
		round = stand(round); // player 20; dealer 16 draws TS -> 26
		expect(round.phase).toBe('settled');
		expect(round.results[0]).toEqual({ outcome: 'win', payout: 20 });
	});

	it('pushes on equal totals', () => {
		let round = startRound(shoeInDealOrder('KH', '9C', '8D', '9H'), BET);
		round = stand(round); // 18 vs 18
		expect(round.results[0]).toEqual({ outcome: 'push', payout: BET });
	});

	it('dealer stands on 17 and beats a lower hand', () => {
		let round = startRound(shoeInDealOrder('KH', '9C', '6D', '8H'), BET);
		round = stand(round); // player 16 vs dealer 17
		expect(round.results[0].outcome).toBe('lose');
		expect(round.dealerCards).toHaveLength(2);
	});
});

describe('double down', () => {
	it('doubles the bet, takes one card, and ends the hand', () => {
		let round = startRound(
			shoeInDealOrder('6C', '9C', '5D', '8H', 'TS'),
			BET
		);
		expect(canDouble(round)).toBe(true);
		round = doubleDown(round); // 11 + 10 = 21 vs dealer 17
		expect(round.phase).toBe('settled');
		expect(round.hands[0].bet).toBe(20);
		expect(round.results[0]).toEqual({ outcome: 'win', payout: 40 });
		expect(totalStaked(round)).toBe(20);
	});

	it('is not allowed with three cards', () => {
		let round = startRound(
			shoeInDealOrder('2C', '9C', '3D', '8H', '2S'),
			BET
		);
		round = hit(round); // now holding 3 cards
		expect(canDouble(round)).toBe(false);
	});
});

describe('split', () => {
	it('plays two hands independently and settles each', () => {
		let round = startRound(
			shoeInDealOrder('8S', 'TS', '8D', '7H', '3C', 'TC'),
			BET
		);
		expect(canSplit(round)).toBe(true);
		round = split(round); // hand 1: 8+3=11, hand 2: 8+10=18
		expect(round.hands).toHaveLength(2);
		expect(round.activeHand).toBe(0);
		round = stand(round); // stand on 11 (bad play, legal move)
		round = stand(round); // stand on 18
		expect(round.phase).toBe('settled');
		expect(round.results[0].outcome).toBe('lose'); // 11 vs 17
		expect(round.results[1].outcome).toBe('win'); // 18 vs 17
		expect(totalStaked(round)).toBe(20);
		expect(totalPayout(round)).toBe(20);
	});

	it('gives split aces exactly one card each and auto-settles', () => {
		const round = split(
			startRound(
				shoeInDealOrder('AS', '9C', 'AD', '7H', '9D', '8C', '2C'),
				BET
			)
		);
		// A+9=20 and A+8=19, both frozen; dealer 16 draws 2C -> 18.
		expect(round.phase).toBe('settled');
		expect(round.results[0].outcome).toBe('win');
		expect(round.results[1].outcome).toBe('win');
	});

	it('pays 21 after a split as a regular win, not blackjack', () => {
		let round = split(
			startRound(
				shoeInDealOrder('TS', '9C', 'TD', '7H', 'AS', '5D', '4C'),
				BET
			)
		);
		// Hand 1: T+A = 21 (auto-finished), hand 2: T+5 = 15, active.
		expect(round.activeHand).toBe(1);
		round = stand(round); // dealer 16 draws 4C -> 20
		expect(round.results[0]).toEqual({ outcome: 'win', payout: 20 });
		expect(round.results[1].outcome).toBe('lose');
	});
});
