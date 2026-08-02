import { hiLoValue, runningCount, trueCount } from '../counting';
import { createShoe } from '../deck';
import { Card, Rank, Suit } from '../types';

const c = (code: string): Card => ({
	rank: code[0] as Rank,
	suit: code[1] as Suit,
});

describe('hiLoValue', () => {
	it('scores low cards +1, middle cards 0, high cards -1', () => {
		expect(hiLoValue('2')).toBe(1);
		expect(hiLoValue('6')).toBe(1);
		expect(hiLoValue('7')).toBe(0);
		expect(hiLoValue('9')).toBe(0);
		expect(hiLoValue('T')).toBe(-1);
		expect(hiLoValue('K')).toBe(-1);
		expect(hiLoValue('A')).toBe(-1);
	});
});

describe('runningCount', () => {
	it('sums Hi-Lo values', () => {
		expect(runningCount(['2C', '5D', 'KH', '8S'].map(c))).toBe(1);
	});

	it('is zero over a full deck (balanced count)', () => {
		expect(runningCount(createShoe(1))).toBe(0);
		expect(runningCount(createShoe(6))).toBe(0);
	});
});

describe('trueCount', () => {
	it('divides by decks remaining', () => {
		expect(trueCount(6, 3 * 52)).toBe(2);
		expect(trueCount(-4, 2 * 52)).toBe(-2);
	});

	it('never divides by less than half a deck', () => {
		expect(trueCount(3, 5)).toBe(6);
	});
});
