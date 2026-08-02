import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

interface ChipProps {
	value: number;
	onPress?: () => void;
	disabled?: boolean;
	size?: number;
}

const chipColor = (value: number): string => {
	if (value >= 100) return colors.chipBlack;
	if (value >= 50) return colors.chipBlue;
	if (value >= 25) return colors.chipGreen;
	return colors.chipRed;
};

/** A casino betting chip. */
export default function Chip({
	value,
	onPress,
	disabled = false,
	size = 58,
}: ChipProps) {
	return (
		<Pressable
			onPress={onPress}
			disabled={disabled || !onPress}
			style={({ pressed }) => [
				styles.chip,
				{
					width: size,
					height: size,
					borderRadius: size / 2,
					backgroundColor: chipColor(value),
				},
				disabled && styles.disabled,
				pressed && !disabled && styles.pressed,
			]}
			accessibilityRole='button'
			accessibilityLabel={`Bet ${value}`}
		>
			<View
				style={[
					styles.inner,
					{
						width: size * 0.72,
						height: size * 0.72,
						borderRadius: (size * 0.72) / 2,
					},
				]}
			>
				<Text style={[styles.label, { fontSize: size * 0.28 }]}>
					{value}
				</Text>
			</View>
		</Pressable>
	);
}

const styles = StyleSheet.create({
	chip: {
		alignItems: 'center',
		justifyContent: 'center',
		borderWidth: 4,
		borderStyle: 'dashed',
		borderColor: '#ffffff88',
	},
	inner: {
		alignItems: 'center',
		justifyContent: 'center',
		borderWidth: 1.5,
		borderColor: '#ffffff55',
	},
	label: {
		color: colors.white,
		fontWeight: '800',
	},
	disabled: {
		opacity: 0.35,
	},
	pressed: {
		transform: [{ scale: 0.92 }],
	},
});
