import { handValue, isBlackjack, isBust, handLabel } from '../hand';
import { Card, Rank, Suit } from '../types';

const c = (code: string): Card => ({
	rank: code[0] as Rank,
	suit: code[1] as Suit,
});
const hand = (...codes: string[]) => codes.map(c);

describe('handValue', () => {
	it('adds simple cards', () => {
		expect(handValue(hand('2C', '9D'))).toEqual({ total: 11, soft: false });
	});

	it('counts face cards as 10', () => {
		expect(handValue(hand('KC', 'QD', 'JS'))).toEqual({
			total: 30,
			soft: false,
		});
	});

	it('counts an ace as 11 when it fits', () => {
		expect(handValue(hand('AC', '6D'))).toEqual({ total: 17, soft: true });
	});

	it('demotes the ace to 1 when 11 would bust', () => {
		expect(handValue(hand('AC', '6D', '9S'))).toEqual({
			total: 16,
			soft: false,
		});
	});

	it('handles multiple aces', () => {
		expect(handValue(hand('AC', 'AD'))).toEqual({ total: 12, soft: true });
		expect(handValue(hand('AC', 'AD', 'AH', '8S'))).toEqual({
			total: 21,
			soft: true,
		});
	});
});

describe('isBlackjack / isBust', () => {
	it('detects a natural', () => {
		expect(isBlackjack(hand('AC', 'KD'))).toBe(true);
		expect(isBlackjack(hand('AC', '5D', '5H'))).toBe(false); // 21 in 3 cards
		expect(isBlackjack(hand('TC', 'KD'))).toBe(false);
	});

	it('detects a bust', () => {
		expect(isBust(hand('KC', 'QD', '5H'))).toBe(true);
		expect(isBust(hand('AC', 'KD', 'QD'))).toBe(false); // soft ace saves it
	});
});

describe('handLabel', () => {
	it('labels soft, hard, blackjack, and bust hands', () => {
		expect(handLabel(hand('AC', '6D'))).toBe('Soft 17');
		expect(handLabel(hand('TC', '7D'))).toBe('17');
		expect(handLabel(hand('AC', 'KD'))).toBe('Blackjack!');
		expect(handLabel(hand('KC', 'QD', '5H'))).toBe('Bust (25)');
	});
});
