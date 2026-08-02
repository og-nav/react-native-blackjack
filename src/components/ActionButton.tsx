import React from 'react';
import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { colors, radii } from '../theme';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';

interface ActionButtonProps {
	label: string;
	onPress: () => void;
	variant?: Variant;
	disabled?: boolean;
	style?: ViewStyle;
	small?: boolean;
}

const VARIANT_STYLES: Record<Variant, { bg: string; fg: string; border?: string }> = {
	primary: { bg: colors.gold, fg: '#3a2d10' },
	secondary: { bg: colors.surfaceRaised, fg: colors.text },
	danger: { bg: colors.lose, fg: colors.white },
	ghost: { bg: 'transparent', fg: colors.gold, border: colors.goldDark },
};

export default function ActionButton({
	label,
	onPress,
	variant = 'secondary',
	disabled = false,
	style,
	small = false,
}: ActionButtonProps) {
	const v = VARIANT_STYLES[variant];
	return (
		<Pressable
			onPress={onPress}
			disabled={disabled}
			style={({ pressed }) => [
				styles.button,
				small && styles.buttonSmall,
				{
					backgroundColor: v.bg,
					borderColor: v.border ?? 'transparent',
					borderWidth: v.border ? 1 : 0,
				},
				disabled && styles.disabled,
				pressed && !disabled && styles.pressed,
				style,
			]}
			accessibilityRole='button'
			accessibilityLabel={label}
		>
			<Text
				style={[
					styles.label,
					small && styles.labelSmall,
					{ color: v.fg },
				]}
			>
				{label}
			</Text>
		</Pressable>
	);
}

const styles = StyleSheet.create({
	button: {
		paddingVertical: 14,
		paddingHorizontal: 20,
		borderRadius: radii.md,
		alignItems: 'center',
		justifyContent: 'center',
	},
	buttonSmall: {
		paddingVertical: 8,
		paddingHorizontal: 14,
		borderRadius: radii.sm,
	},
	label: {
		fontSize: 16,
		fontWeight: '700',
	},
	labelSmall: {
		fontSize: 13,
	},
	disabled: {
		opacity: 0.35,
	},
	pressed: {
		opacity: 0.75,
		transform: [{ scale: 0.98 }],
	},
});
