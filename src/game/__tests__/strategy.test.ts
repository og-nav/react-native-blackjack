import { basicStrategy } from '../strategy';
import { Card, Rank, Suit } from '../types';

const c = (code: string): Card => ({
	rank: code[0] as Rank,
	suit: code[1] as Suit,
});
const play = (playerCodes: string[], dealerCode: string) =>
	basicStrategy(playerCodes.map(c), c(dealerCode)).action;

describe('hard totals', () => {
	it('always stands on 17+', () => {
		expect(play(['TC', '7D'], 'AS')).toBe('stand');
		expect(play(['KC', '9D'], '6S')).toBe('stand');
	});

	it('stands on stiff hands vs weak dealers, hits vs strong', () => {
		expect(play(['TC', '6D'], '6S')).toBe('stand'); // 16 vs 6
		expect(play(['TC', '6D'], 'TS')).toBe('hit'); // 16 vs 10
		expect(play(['TC', '2D'], '2S')).toBe('hit'); // 12 vs 2
		expect(play(['TC', '2D'], '4S')).toBe('stand'); // 12 vs 4
		expect(play(['TC', '3D'], '2S')).toBe('stand'); // 13 vs 2
	});

	it('doubles 11 vs everything but an ace', () => {
		expect(play(['6C', '5D'], '6S')).toBe('double');
		expect(play(['6C', '5D'], 'TS')).toBe('double');
		expect(play(['6C', '5D'], 'AS')).toBe('hit');
	});

	it('doubles 10 vs 2-9 only', () => {
		expect(play(['6C', '4D'], '9S')).toBe('double');
		expect(play(['6C', '4D'], 'TS')).toBe('hit');
	});

	it('doubles 9 vs 3-6 only', () => {
		expect(play(['6C', '3D'], '4S')).toBe('double');
		expect(play(['6C', '3D'], '2S')).toBe('hit');
		expect(play(['6C', '3D'], '7S')).toBe('hit');
	});

	it('always hits 8 or less', () => {
		expect(play(['5C', '3D'], '6S')).toBe('hit');
	});
});

describe('soft totals', () => {
	it('stands on soft 19+', () => {
		expect(play(['AC', '8D'], '6S')).toBe('stand');
	});

	it('plays soft 18 by the book', () => {
		expect(play(['AC', '7D'], '2S')).toBe('stand');
		expect(play(['AC', '7D'], '3S')).toBe('double');
		expect(play(['AC', '7D'], '6S')).toBe('double');
		expect(play(['AC', '7D'], '7S')).toBe('stand');
		expect(play(['AC', '7D'], '9S')).toBe('hit');
	});

	it('doubles small soft hands only vs weak dealers', () => {
		expect(play(['AC', '2D'], '5S')).toBe('double');
		expect(play(['AC', '2D'], '4S')).toBe('hit');
		expect(play(['AC', '6D'], '3S')).toBe('double');
		expect(play(['AC', '6D'], '2S')).toBe('hit');
	});
});

describe('pairs', () => {
	it('always splits aces and eights', () => {
		expect(play(['AC', 'AD'], 'AS')).toBe('split');
		expect(play(['8C', '8D'], 'TS')).toBe('split');
	});

	it('never splits tens or fives', () => {
		expect(play(['TC', 'TD'], '6S')).toBe('stand');
		expect(play(['KC', 'QD'], '6S')).toBe('stand'); // mixed ten-values are a pair
		expect(play(['5C', '5D'], '6S')).toBe('double'); // 5,5 is hard 10
		expect(play(['5C', '5D'], 'TS')).toBe('hit');
	});

	it('splits nines except vs 7, 10, ace', () => {
		expect(play(['9C', '9D'], '6S')).toBe('split');
		expect(play(['9C', '9D'], '7S')).toBe('stand');
		expect(play(['9C', '9D'], '9S')).toBe('split');
		expect(play(['9C', '9D'], 'TS')).toBe('stand');
	});

	it('splits small pairs only vs weak dealers', () => {
		expect(play(['2C', '2D'], '7S')).toBe('split');
		expect(play(['2C', '2D'], '8S')).toBe('hit');
		expect(play(['6C', '6D'], '6S')).toBe('split');
		expect(play(['6C', '6D'], '7S')).toBe('hit');
		expect(play(['4C', '4D'], '5S')).toBe('split');
		expect(play(['4C', '4D'], '4S')).toBe('hit');
	});
});

describe('multi-card fallbacks', () => {
	it('hits instead of doubling with 3+ cards', () => {
		expect(play(['2C', '3D', '6H'], '6S')).toBe('hit'); // 11, can't double
	});

	it('stands on 3-card soft 18 where the chart says double', () => {
		expect(play(['AC', '3D', '4H'], '6S')).toBe('stand');
	});

	it('provides a reason string', () => {
		const result = basicStrategy([c('8C'), c('8D')], c('TS'));
		expect(result.reason.length).toBeGreaterThan(10);
	});
});
