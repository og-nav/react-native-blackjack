import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp, ZoomIn } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import Screen from '../components/Screen';
import PlayingCard from '../components/PlayingCard';
import ActionButton from '../components/ActionButton';
import StatPill from '../components/StatPill';
import { colors, radii, spacing } from '../theme';

import { Card, cardCode } from '../game/types';
import { createShuffledShoe } from '../game/deck';
import { runningCount } from '../game/counting';

const DECK_OPTIONS = [1, 2, 4] as const;
const SPEED_OPTIONS = [
	{ label: 'Slow', ms: 1400 },
	{ label: 'Normal', ms: 900 },
	{ label: 'Fast', ms: 550 },
	{ label: 'Turbo', ms: 350 },
] as const;

type DrillPhase = 'setup' | 'running' | 'guessing' | 'result';

export default function CountingScreen() {
	const [numDecks, setNumDecks] = useState<number>(1);
	const [speedIndex, setSpeedIndex] = useState(1);
	const [phase, setPhase] = useState<DrillPhase>('setup');
	const [cards, setCards] = useState<Card[]>([]);
	const [position, setPosition] = useState(0);
	const [guess, setGuess] = useState(0);
	const timer = useRef<ReturnType<typeof setInterval> | null>(null);

	const stopTimer = useCallback(() => {
		if (timer.current) {
			clearInterval(timer.current);
			timer.current = null;
		}
	}, []);

	useEffect(() => stopTimer, [stopTimer]);

	const start = useCallback(() => {
		const shoe = createShuffledShoe(numDecks);
		setCards(shoe);
		setPosition(0);
		setGuess(0);
		setPhase('running');
	}, [numDecks]);

	// Advance through the deck while running.
	useEffect(() => {
		if (phase !== 'running') return;
		stopTimer();
		timer.current = setInterval(() => {
			setPosition((p) => {
				if (p + 1 >= cards.length) {
					stopTimer();
					setPhase('guessing');
					return p;
				}
				return p + 1;
			});
		}, SPEED_OPTIONS[speedIndex].ms);
		return stopTimer;
	}, [phase, cards.length, speedIndex, stopTimer]);

	const stopEarly = useCallback(() => {
		stopTimer();
		setPhase('guessing');
	}, [stopTimer]);

	const checkGuess = useCallback(() => {
		setPhase('result');
		const actual = runningCount(cards.slice(0, position + 1));
		Haptics.notificationAsync(
			guess === actual
				? Haptics.NotificationFeedbackType.Success
				: Haptics.NotificationFeedbackType.Error
		).catch(() => {});
	}, [cards, position, guess]);

	const reset = useCallback(() => {
		stopTimer();
		setPhase('setup');
	}, [stopTimer]);

	const cardsSeen = phase === 'setup' ? 0 : position + 1;
	const actualCount =
		phase === 'result' ? runningCount(cards.slice(0, position + 1)) : 0;
	const currentCard = cards[position];

	return (
		<Screen
			title='Card Counting'
			subtitle='Hi-Lo running count drill'
			headerRight={
				phase !== 'setup' ? (
					<StatPill
						label='Cards'
						value={`${cardsSeen}/${cards.length}`}
					/>
				) : undefined
			}
		>
			<ScrollView
				contentContainerStyle={styles.scroll}
				showsVerticalScrollIndicator={false}
			>
				{phase === 'setup' ? (
					<>
						<View style={styles.settingBlock}>
							<Text style={styles.settingLabel}>Decks</Text>
							<View style={styles.optionRow}>
								{DECK_OPTIONS.map((d) => (
									<ActionButton
										key={d}
										label={`${d}`}
										small
										variant={
											numDecks === d
												? 'primary'
												: 'secondary'
										}
										onPress={() => setNumDecks(d)}
										style={styles.optionButton}
									/>
								))}
							</View>
						</View>
						<View style={styles.settingBlock}>
							<Text style={styles.settingLabel}>Speed</Text>
							<View style={styles.optionRow}>
								{SPEED_OPTIONS.map((s, i) => (
									<ActionButton
										key={s.label}
										label={s.label}
										small
										variant={
											speedIndex === i
												? 'primary'
												: 'secondary'
										}
										onPress={() => setSpeedIndex(i)}
										style={styles.optionButton}
									/>
								))}
							</View>
						</View>

						<ActionButton
							label='Start Drill'
							variant='primary'
							onPress={start}
							style={styles.startButton}
						/>

						{/* Hi-Lo reference */}
						<View style={styles.reference}>
							<Text style={styles.referenceTitle}>
								Hi-Lo values
							</Text>
							<View style={styles.referenceRow}>
								<Text style={[styles.refValue, { color: colors.win }]}>
									2–6 → +1
								</Text>
								<Text style={[styles.refValue, { color: colors.textMuted }]}>
									7–9 → 0
								</Text>
								<Text style={[styles.refValue, { color: colors.lose }]}>
									10–A → −1
								</Text>
							</View>
							<Text style={styles.referenceHint}>
								Keep a running total as cards flash by. A full
								deck always ends at exactly 0 — that's how
								you'll know you kept up.
							</Text>
						</View>
					</>
				) : (
					<>
						<View style={styles.stage}>
							{phase === 'running' && currentCard ? (
								<Animated.View
									key={cardCode(currentCard) + position}
									entering={ZoomIn.duration(140)}
								>
									<PlayingCard
										card={currentCard}
										width={150}
										animated={false}
									/>
								</Animated.View>
							) : phase === 'guessing' ? (
								<View style={styles.guessBox}>
									<Text style={styles.guessLabel}>
										Your running count?
									</Text>
									<View style={styles.stepper}>
										<ActionButton
											label='−'
											variant='secondary'
											onPress={() =>
												setGuess((g) => g - 1)
											}
											style={styles.stepButton}
										/>
										<Text style={styles.guessValue}>
											{guess > 0 ? `+${guess}` : guess}
										</Text>
										<ActionButton
											label='+'
											variant='secondary'
											onPress={() =>
												setGuess((g) => g + 1)
											}
											style={styles.stepButton}
										/>
									</View>
									<ActionButton
										label='Check'
										variant='primary'
										onPress={checkGuess}
									/>
								</View>
							) : (
								<Animated.View
									entering={FadeInUp}
									style={styles.resultBox}
								>
									<Text
										style={[
											styles.resultTitle,
											{
												color:
													guess === actualCount
														? colors.win
														: colors.lose,
											},
										]}
									>
										{guess === actualCount
											? 'Perfect count!'
											: `Off by ${Math.abs(guess - actualCount)}`}
									</Text>
									<Text style={styles.resultDetail}>
										You said{' '}
										{guess > 0 ? `+${guess}` : guess}, the
										count was{' '}
										{actualCount > 0
											? `+${actualCount}`
											: actualCount}{' '}
										after {cardsSeen} cards.
									</Text>
									<ActionButton
										label='Go Again'
										variant='primary'
										onPress={reset}
										style={styles.againButton}
									/>
								</Animated.View>
							)}
						</View>

						{phase === 'running' ? (
							<View style={styles.runControls}>
								<ActionButton
									label='Stop & Guess'
									variant='primary'
									onPress={stopEarly}
								/>
								<ActionButton
									label='Cancel'
									variant='ghost'
									small
									onPress={reset}
								/>
							</View>
						) : null}
					</>
				)}
			</ScrollView>
		</Screen>
	);
}

const styles = StyleSheet.create({
	scroll: {
		paddingBottom: spacing.xl,
		flexGrow: 1,
	},
	settingBlock: {
		marginTop: spacing.md,
	},
	settingLabel: {
		color: colors.textMuted,
		fontWeight: '700',
		fontSize: 13,
		textTransform: 'uppercase',
		letterSpacing: 1,
		marginBottom: spacing.sm,
	},
	optionRow: {
		flexDirection: 'row',
		gap: spacing.sm,
	},
	optionButton: {
		flexGrow: 1,
	},
	startButton: {
		marginTop: spacing.lg,
	},
	reference: {
		marginTop: spacing.xl,
		backgroundColor: colors.surface,
		borderRadius: radii.md,
		padding: spacing.md,
	},
	referenceTitle: {
		color: colors.gold,
		fontWeight: '800',
		fontSize: 15,
		marginBottom: spacing.sm,
	},
	referenceRow: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		marginBottom: spacing.sm,
	},
	refValue: {
		fontWeight: '800',
		fontSize: 15,
	},
	referenceHint: {
		color: colors.textMuted,
		fontSize: 13,
		lineHeight: 19,
	},
	stage: {
		flex: 1,
		minHeight: 340,
		alignItems: 'center',
		justifyContent: 'center',
		backgroundColor: colors.felt,
		borderRadius: radii.lg,
		borderWidth: 4,
		borderColor: colors.feltBorder,
		marginTop: spacing.sm,
		padding: spacing.md,
	},
	guessBox: {
		alignItems: 'center',
		gap: spacing.md,
	},
	guessLabel: {
		color: colors.white,
		fontSize: 18,
		fontWeight: '700',
	},
	stepper: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: spacing.md,
	},
	stepButton: {
		minWidth: 64,
	},
	guessValue: {
		color: colors.gold,
		fontSize: 42,
		fontWeight: '900',
		minWidth: 90,
		textAlign: 'center',
	},
	resultBox: {
		alignItems: 'center',
		gap: spacing.sm,
	},
	resultTitle: {
		fontSize: 26,
		fontWeight: '900',
	},
	resultDetail: {
		color: colors.white,
		fontSize: 15,
		textAlign: 'center',
		lineHeight: 22,
	},
	againButton: {
		marginTop: spacing.sm,
	},
	runControls: {
		marginTop: spacing.md,
		gap: spacing.sm,
		alignItems: 'center',
	},
});
