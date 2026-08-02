/**
 * App-wide design tokens: a dark casino look with a green felt table.
 */
export const colors = {
	background: '#101614',
	surface: '#1b2420',
	surfaceRaised: '#243029',
	felt: '#35654d',
	feltDark: '#2a5240',
	feltBorder: '#224535',
	gold: '#e8c268',
	goldDark: '#b8934a',
	text: '#f2f0e9',
	textMuted: '#9aa8a0',
	textFaint: '#5f6f66',
	win: '#4caf72',
	lose: '#e2574c',
	push: '#8fa3bf',
	info: '#6aa9d8',
	chipRed: '#c0392b',
	chipBlue: '#2e5f9e',
	chipGreen: '#1e8449',
	chipBlack: '#2c3036',
	white: '#ffffff',
} as const;

export const spacing = {
	xs: 4,
	sm: 8,
	md: 16,
	lg: 24,
	xl: 32,
} as const;

export const radii = {
	sm: 8,
	md: 12,
	lg: 20,
	pill: 999,
} as const;

export const typography = {
	title: { fontSize: 24, fontWeight: '700' as const, color: colors.text },
	subtitle: { fontSize: 16, fontWeight: '600' as const, color: colors.textMuted },
	body: { fontSize: 15, color: colors.text },
	small: { fontSize: 12, color: colors.textMuted },
} as const;
