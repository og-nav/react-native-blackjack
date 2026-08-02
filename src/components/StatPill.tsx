import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing } from '../theme';

interface StatPillProps {
	label: string;
	value: string;
	color?: string;
}

/** Small labeled stat badge (e.g. bankroll, streak, accuracy). */
export default function StatPill({
	label,
	value,
	color = colors.gold,
}: StatPillProps) {
	return (
		<View style={styles.pill}>
			<Text style={styles.label}>{label}</Text>
			<Text style={[styles.value, { color }]}>{value}</Text>
		</View>
	);
}

const styles = StyleSheet.create({
	pill: {
		backgroundColor: colors.surface,
		borderRadius: radii.md,
		paddingVertical: 6,
		paddingHorizontal: spacing.md,
		alignItems: 'center',
		minWidth: 76,
	},
	label: {
		color: colors.textFaint,
		fontSize: 10,
		fontWeight: '700',
		textTransform: 'uppercase',
		letterSpacing: 0.5,
	},
	value: {
		fontSize: 16,
		fontWeight: '800',
	},
});
