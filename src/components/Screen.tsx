import React, { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, spacing, typography } from '../theme';

interface ScreenProps {
	title: string;
	subtitle?: string;
	children: ReactNode;
	/** Right-aligned element in the header row (e.g. a stat pill). */
	headerRight?: ReactNode;
}

/** Shared screen scaffold: safe area, dark background, title header. */
export default function Screen({
	title,
	subtitle,
	children,
	headerRight,
}: ScreenProps) {
	const insets = useSafeAreaInsets();
	return (
		<View
			style={[styles.container, { paddingTop: insets.top + spacing.sm }]}
		>
			<View style={styles.header}>
				<View style={styles.headerText}>
					<Text style={typography.title}>{title}</Text>
					{subtitle ? (
						<Text style={styles.subtitle}>{subtitle}</Text>
					) : null}
				</View>
				{headerRight}
			</View>
			{children}
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: colors.background,
		paddingHorizontal: spacing.md,
	},
	header: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		marginBottom: spacing.sm,
	},
	headerText: {
		flex: 1,
	},
	subtitle: {
		...typography.small,
		marginTop: 2,
	},
});
