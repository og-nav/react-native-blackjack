import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import Screen from '../components/Screen';
import PlayingCard from '../components/PlayingCard';
import ActionButton from '../components/ActionButton';
import StatPill from '../components/StatPill';
import { usePersistentState } from '../state/usePersistentState';
import { colors, radii, spacing } from '../theme';

import { Card, rankValue } from '../game/types';
import { createShuffledShoe } from '../game/deck';
import { handLabel } from '../game/hand';
import {
	ACTION_LABELS,
	Action,
	StrategyResult,
	basicStrategy,
} from '../game/strategy';

interface Drill {
	playerCards: [Card, Card];
	dealerUpcard: Card;
	answer: StrategyResult;
}

interface TrainerStats {
	correct: number;
	total: number;
	streak: number;
	bestStreak: number;
}

const EMPTY_STATS: TrainerStats = {
	correct: 0,
	total: 0,
	streak: 0,
	bestStreak: 0,
};

const dealDrill = (): Drill => {
	const shoe = createShuffledShoe(1);
	const playerCards: [Card, Card] = [shoe.pop()!, shoe.pop()!];
	const dealerUpcard = shoe.pop()!;
	return {
		playerCards,
		dealerUpcard,
		answer: basicStrategy(playerCards, dealerUpcard),
	};
};

type Feedback =
	| { kind: 'correct'; answer: StrategyResult }
	| { kind: 'wrong'; picked: Action; answer: StrategyResult };

export default function TrainerScreen() {
	const [stats, setStats, statsLoaded] = usePersistentState<TrainerStats>(
		'trainerStats',
		EMPTY_STATS
	);
	const [drill, setDrill] = useState<Drill>(dealDrill);
	const [feedback, setFeedback] = useState<Feedback | null>(null);
	const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(
		() => () => {
			if (advanceTimer.current) clearTimeout(advanceTimer.current);
		},
		[]
	);

	const nextDrill = useCallback(() => {
		if (advanceTimer.current) clearTimeout(advanceTimer.current);
		setFeedback(null);
		setDrill(dealDrill());
	}, []);

	const answer = useCallback(
		(picked: Action) => {
			if (feedback) return; // already answered
			const correct = picked === drill.answer.action;
			setFeedback(
				correct
					? { kind: 'correct', answer: drill.answer }
					: { kind: 'wrong', picked, answer: drill.answer }
			);
			setStats((s) => {
				const streak = correct ? s.streak + 1 : 0;
				return {
					correct: s.correct + (correct ? 1 : 0),
					total: s.total + 1,
					streak,
					bestStreak: Math.max(s.bestStreak, streak),
				};
			});
			Haptics.notificationAsync(
				correct
					? Haptics.NotificationFeedbackType.Success
					: Haptics.NotificationFeedbackType.Error
			).catch(() => {});
			if (correct) {
				advanceTimer.current = setTimeout(nextDrill, 1200);
			}
		},
		[drill, feedback, nextDrill, setStats]
	);

	const isPair =
		rankValue(drill.playerCards[0].rank) ===
		rankValue(drill.playerCards[1].rank);
	const accuracy =
		stats.total === 0
			? '—'
			: `${Math.round((stats.correct / stats.total) * 100)}%`;

	return (
		<Screen
			title='Strategy Trainer'
			subtitle='What does the book say?'
			headerRight={<StatPill label='Streak' value={`${stats.streak}`} />}
		>
			<ScrollView
				contentContainerStyle={styles.scroll}
				showsVerticalScrollIndicator={false}
			>
				<View style={styles.table}>
					<Text style={styles.handTitle}>Dealer shows</Text>
					<View style={styles.cardRow}>
						<PlayingCard
							key={`d-${drill.dealerUpcard.rank}${drill.dealerUpcard.suit}`}
							card={drill.dealerUpcard}
						/>
						<PlayingCard animated={false} overlap />
					</View>

					<Text style={styles.handTitle}>
						Your hand — {handLabel([...drill.playerCards])}
					</Text>
					<View style={styles.cardRow}>
						{drill.playerCards.map((card, i) => (
							<PlayingCard
								key={`p-${card.rank}${card.suit}-${i}`}
								card={card}
								overlap={i > 0}
							/>
						))}
					</View>
				</View>

				{/* Feedback */}
				<View style={styles.feedbackArea}>
					{feedback ? (
						<Animated.View
							entering={FadeInUp}
							style={[
								styles.feedback,
								feedback.kind === 'correct'
									? styles.feedbackCorrect
									: styles.feedbackWrong,
							]}
						>
							<Text style={styles.feedbackTitle}>
								{feedback.kind === 'correct'
									? `Correct — ${ACTION_LABELS[feedback.answer.action]}`
									: `Not quite. Book play: ${ACTION_LABELS[feedback.answer.action]}`}
							</Text>
							<Text style={styles.feedbackReason}>
								{feedback.answer.reason}
							</Text>
							{feedback.kind === 'wrong' ? (
								<ActionButton
									label='Next Hand'
									variant='primary'
									small
									onPress={nextDrill}
									style={styles.nextButton}
								/>
							) : null}
						</Animated.View>
					) : (
						<Text style={styles.prompt}>
							Pick the correct basic-strategy play
						</Text>
					)}
				</View>

				{/* Answers */}
				<View style={styles.actions}>
					{(
						['hit', 'stand', 'double', 'split'] as Action[]
					).map((action) => (
						<ActionButton
							key={action}
							label={ACTION_LABELS[action]}
							variant='secondary'
							disabled={
								(action === 'split' && !isPair) ||
								feedback?.kind === 'correct'
							}
							onPress={() => answer(action)}
							style={styles.actionButton}
						/>
					))}
				</View>

				{/* Stats */}
				<View style={styles.statsRow}>
					<StatPill label='Accuracy' value={accuracy} />
					<StatPill
						label='Correct'
						value={`${stats.correct}`}
						color={colors.win}
					/>
					<StatPill
						label='Hands'
						value={`${stats.total}`}
						color={colors.text}
					/>
					<StatPill label='Best' value={`${stats.bestStreak}`} />
				</View>
				{statsLoaded && stats.total > 0 ? (
					<ActionButton
						label='Reset stats'
						variant='ghost'
						small
						onPress={() => setStats(EMPTY_STATS)}
						style={styles.resetButton}
					/>
				) : null}
			</ScrollView>
		</Screen>
	);
}

const styles = StyleSheet.create({
	scroll: {
		paddingBottom: spacing.xl,
	},
	table: {
		backgroundColor: colors.felt,
		borderRadius: radii.lg,
		borderWidth: 4,
		borderColor: colors.feltBorder,
		padding: spacing.md,
	},
	handTitle: {
		color: '#ffffffaa',
		fontSize: 13,
		fontWeight: '700',
		textTransform: 'uppercase',
		letterSpacing: 1,
		marginTop: spacing.sm,
		marginBottom: spacing.xs,
	},
	cardRow: {
		flexDirection: 'row',
		paddingLeft: spacing.xs,
		minHeight: 104,
	},
	feedbackArea: {
		minHeight: 108,
		justifyContent: 'center',
		marginVertical: spacing.sm,
	},
	prompt: {
		color: colors.textMuted,
		textAlign: 'center',
		fontSize: 15,
	},
	feedback: {
		borderRadius: radii.md,
		padding: spacing.md,
		borderLeftWidth: 4,
		backgroundColor: colors.surface,
	},
	feedbackCorrect: {
		borderLeftColor: colors.win,
	},
	feedbackWrong: {
		borderLeftColor: colors.lose,
	},
	feedbackTitle: {
		color: colors.text,
		fontWeight: '800',
		fontSize: 16,
	},
	feedbackReason: {
		color: colors.textMuted,
		marginTop: 4,
		fontSize: 14,
		lineHeight: 20,
	},
	nextButton: {
		marginTop: spacing.sm,
		alignSelf: 'flex-start',
	},
	actions: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: spacing.sm,
		justifyContent: 'center',
	},
	actionButton: {
		minWidth: 150,
		flexGrow: 1,
	},
	statsRow: {
		flexDirection: 'row',
		justifyContent: 'center',
		gap: spacing.sm,
		marginTop: spacing.lg,
	},
	resetButton: {
		alignSelf: 'center',
		marginTop: spacing.md,
	},
});
