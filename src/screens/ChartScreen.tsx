import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import Screen from '../components/Screen';
import ActionButton from '../components/ActionButton';
import { colors, radii, spacing } from '../theme';
import {
	ChartCell,
	ChartRow,
	DEALER_COLUMNS,
	HARD_CHART,
	PAIR_CHART,
	SOFT_CHART,
} from '../game/strategy';

const CELL_STYLE: Record<ChartCell, { bg: string; label: string }> = {
	H: { bg: '#b3413a', label: 'H' },
	S: { bg: '#2e7d4f', label: 'S' },
	D: { bg: '#2e5f9e', label: 'D' },
	SP: { bg: '#8e5aa8', label: 'SP' },
};

const SECTIONS = [
	{ key: 'hard', title: 'Hard Totals', rows: HARD_CHART },
	{ key: 'soft', title: 'Soft Totals', rows: SOFT_CHART },
	{ key: 'pairs', title: 'Pairs', rows: PAIR_CHART },
] as const;

const LEGEND = [
	{ cell: 'H' as const, name: 'Hit' },
	{ cell: 'S' as const, name: 'Stand' },
	{ cell: 'D' as const, name: 'Double' },
	{ cell: 'SP' as const, name: 'Split' },
];

function ChartTable({ rows }: { rows: ChartRow[] }) {
	return (
		<View style={styles.chart}>
			{/* Header row: dealer upcards */}
			<View style={styles.row}>
				<View style={[styles.cell, styles.labelCell]}>
					<Text style={styles.headerText}>vs</Text>
				</View>
				{DEALER_COLUMNS.map((col) => (
					<View key={col} style={[styles.cell, styles.headerCell]}>
						<Text style={styles.headerText}>{col}</Text>
					</View>
				))}
			</View>
			{rows.map((row) => (
				<View key={row.label} style={styles.row}>
					<View style={[styles.cell, styles.labelCell]}>
						<Text style={styles.labelText}>{row.label}</Text>
					</View>
					{row.cells.map((cell, i) => (
						<View
							key={`${row.label}${i}`}
							style={[
								styles.cell,
								{ backgroundColor: CELL_STYLE[cell].bg },
							]}
						>
							<Text style={styles.cellText}>
								{CELL_STYLE[cell].label}
							</Text>
						</View>
					))}
				</View>
			))}
		</View>
	);
}

export default function ChartScreen() {
	const [section, setSection] = useState<(typeof SECTIONS)[number]['key']>(
		'hard'
	);
	const active = SECTIONS.find((s) => s.key === section)!;

	return (
		<Screen
			title='Strategy Chart'
			subtitle='Multi-deck, dealer stands on soft 17'
		>
			<View style={styles.tabs}>
				{SECTIONS.map((s) => (
					<ActionButton
						key={s.key}
						label={s.title}
						small
						variant={section === s.key ? 'primary' : 'secondary'}
						onPress={() => setSection(s.key)}
						style={styles.tabButton}
					/>
				))}
			</View>

			<ScrollView showsVerticalScrollIndicator={false}>
				<Text style={styles.axisHint}>
					Rows: your hand · Columns: dealer's upcard
				</Text>
				<ChartTable rows={active.rows} />

				<View style={styles.legend}>
					{LEGEND.map((item) => (
						<View key={item.cell} style={styles.legendItem}>
							<View
								style={[
									styles.legendSwatch,
									{
										backgroundColor:
											CELL_STYLE[item.cell].bg,
									},
								]}
							>
								<Text style={styles.cellText}>
									{CELL_STYLE[item.cell].label}
								</Text>
							</View>
							<Text style={styles.legendText}>{item.name}</Text>
						</View>
					))}
				</View>

				<Text style={styles.footnote}>
					When doubling isn't allowed (3+ cards), hit instead — except
					soft 18, where you stand. The Play tab's coach and the
					trainer both use this exact chart.
				</Text>
			</ScrollView>
		</Screen>
	);
}

const styles = StyleSheet.create({
	tabs: {
		flexDirection: 'row',
		gap: spacing.sm,
		marginBottom: spacing.sm,
	},
	tabButton: {
		flex: 1,
	},
	axisHint: {
		color: colors.textFaint,
		fontSize: 12,
		marginBottom: spacing.sm,
		textAlign: 'center',
	},
	chart: {
		borderRadius: radii.md,
		overflow: 'hidden',
	},
	row: {
		flexDirection: 'row',
	},
	cell: {
		flex: 1,
		aspectRatio: 1.15,
		alignItems: 'center',
		justifyContent: 'center',
		margin: 1,
		borderRadius: 4,
	},
	headerCell: {
		backgroundColor: colors.surfaceRaised,
	},
	labelCell: {
		backgroundColor: colors.surface,
		flex: 1.4,
	},
	headerText: {
		color: colors.gold,
		fontWeight: '800',
		fontSize: 12,
	},
	labelText: {
		color: colors.text,
		fontWeight: '700',
		fontSize: 11,
	},
	cellText: {
		color: colors.white,
		fontWeight: '800',
		fontSize: 11,
	},
	legend: {
		flexDirection: 'row',
		justifyContent: 'center',
		gap: spacing.md,
		marginTop: spacing.md,
	},
	legendItem: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 6,
	},
	legendSwatch: {
		width: 26,
		height: 26,
		borderRadius: 6,
		alignItems: 'center',
		justifyContent: 'center',
	},
	legendText: {
		color: colors.textMuted,
		fontSize: 13,
		fontWeight: '600',
	},
	footnote: {
		color: colors.textFaint,
		fontSize: 12,
		lineHeight: 18,
		marginTop: spacing.lg,
		marginBottom: spacing.xl,
		textAlign: 'center',
	},
});
