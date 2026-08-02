import React from 'react';
import { Image, StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Card, cardCode } from '../game/types';
import { getCardImage } from './card-images';
import { radii } from '../theme';

// Standard poker card proportions (2.5" x 3.5").
const ASPECT_RATIO = 2.5 / 3.5;

interface PlayingCardProps {
	/** The card to show, or undefined for a face-down card. */
	card?: Card;
	width?: number;
	/** Overlap cards in a hand by shifting each after the first. */
	overlap?: boolean;
	/** Deal-in animation. */
	animated?: boolean;
}

export default function PlayingCard({
	card,
	width = 72,
	overlap = false,
	animated = true,
}: PlayingCardProps) {
	const height = width / ASPECT_RATIO;
	const code = card ? cardCode(card) : 'back';

	const image = (
		<Image
			source={getCardImage(code)}
			style={[styles.card, { width, height }]}
			resizeMode='stretch'
			accessibilityLabel={code === 'back' ? 'Face-down card' : code}
		/>
	);

	return (
		<Animated.View
			entering={animated ? FadeInDown.springify().damping(16) : undefined}
			style={overlap ? { marginLeft: -width * 0.55 } : undefined}
		>
			{image}
		</Animated.View>
	);
}

const styles = StyleSheet.create({
	card: {
		borderRadius: radii.sm,
		backgroundColor: '#fff',
		borderWidth: StyleSheet.hairlineWidth,
		borderColor: '#00000033',
	},
});
