import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import Screen from '../components/Screen';
import PlayingCard from '../components/PlayingCard';
import ActionButton from '../components/ActionButton';
import Chip from '../components/Chip';
import StatPill from '../components/StatPill';
import { usePersistentState } from '../state/usePersistentState';
import { colors, radii, spacing } from '../theme';

import { Card } from '../game/types';
import { createShuffledShoe } from '../game/deck';
import { handLabel, handValue, isBust } from '../game/hand';
import { ACTION_LABELS, basicStrategy } from '../game/strategy';
import {
	Round,
	canDouble,
	canSplit,
	doubleDown,
	hit,
	split,
	stand,
	startRound,
	totalPayout,
	totalStaked,
} from '../game/blackjack';

const NUM_DECKS = 6;
const RESHUFFLE_AT = 52; // reshuffle when fewer cards than this remain
const STARTING_BANKROLL = 1000;
const CHIP_VALUES = [5, 25, 50, 100];

interface GameStats {
	wins: number;
	losses: number;
	pushes: number;
	blackjacks: number;
}

const EMPTY_STATS: GameStats = { wins: 0, losses: 0, pushes: 0, blackjacks: 0 };

const OUTCOME_TEXT: Record<string, { text: string; color: string }> = {
	blackjack: { text: 'Blackjack! Paid 3:2', color: colors.gold },
	win: { text: 'You win!', color: colors.win },
	push: { text: 'Push', color: colors.push },
	lose: { text: 'Dealer wins', color: colors.lose },
};

export default function PlayScreen() {
	const [bankroll, setBankroll] = usePersistentState(
		'bankroll',
		STARTING_BANKROLL
	);
	const [stats, setStats] = usePersistentState<GameStats>(
		'gameStats',
		EMPTY_STATS
	);
	const [coach, setCoach] = usePersistentState('coach', true);

	const [shoe, setShoe] = useState<Card[]>(() =>
		createShuffledShoe(NUM_DECKS)
	);
	const [round, setRound] = useState<Round | null>(null);
	const [bet, setBet] = useState(0);
	const [netResult, setNetResult] = useState<number | null>(null);

	const recordResults = useCallback(
		(settled: Round) => {
			const returned = totalPayout(settled);
			const staked = totalStaked(settled);
			setBankroll((b) => b + returned);
			setNetResult(returned - staked);
			setStats((s) => {
				const next = { ...s };
				for (const r of settled.results) {
					if (r.outcome === 'blackjack') {
						next.blackjacks++;
						next.wins++;
					} else if (r.outcome === 'win') next.wins++;
					else if (r.outcome === 'push') next.pushes++;
					else next.losses++;
				}
				return next;
			});
			const won = returned - staked;
			Haptics.notificationAsync(
				won > 0
					? Haptics.NotificationFeedbackType.Success
					: won < 0
						? Haptics.NotificationFeedbackType.Error
						: Haptics.NotificationFeedbackType.Warning
			).catch(() => {});
		},
		[setBankroll, setStats]
	);

	/** Apply an engine action, keeping bankroll in sync with extra stakes. */
	const applyAction = useCallback(
		(action: (r: Round) => Round) => {
			if (!round || round.phase !== 'player') return;
			const next = action(round);
			const extraStake = totalStaked(next) - totalStaked(round);
			if (extraStake > 0) setBankroll((b) => b - extraStake);
			setRound(next);
			if (next.phase === 'settled') recordResults(next);
		},
		[round, recordResults, setBankroll]
	);

	const deal = useCallback(() => {
		if (bet <= 0 || bet > bankroll) return;
		let currentShoe = shoe;
		if (currentShoe.length < RESHUFFLE_AT) {
			currentShoe = createShuffledShoe(NUM_DECKS);
		}
		setBankroll((b) => b - bet);
		setNetResult(null);
		const newRound = startRound(currentShoe, bet);
		setShoe(newRound.shoe);
		setRound(newRound);
		if (newRound.phase === 'settled') recordResults(newRound);
	}, [bet, bankroll, shoe, setBankroll, recordResults]);

	const nextHand = useCallback(() => {
		if (round) setShoe(round.shoe);
		setRound(null);
		setNetResult(null);
	}, [round]);

	const resetBankroll = useCallback(() => {
		setBankroll(STARTING_BANKROLL);
		setStats(EMPTY_STATS);
	}, [setBankroll, setStats]);

	const inRound = round !== null;
	const settled = round?.phase === 'settled';
	const playerTurn = round?.phase === 'player';
	const activeHand = playerTurn ? round.hands[round.activeHand] : null;
	const doubleAffordable =
		activeHand !== null && bankroll >= activeHand.bet;
	const hint =
		coach && round && activeHand
			? basicStrategy(activeHand.cards, round.dealerCards[0], {
					canDouble: canDouble(round) && doubleAffordable,
					canSplit: canSplit(round) && doubleAffordable,
				})
			: null;

	const broke = !inRound && bankroll < 5;

	return (
		<Screen
			title='Blackjack'
			subtitle='6 decks · dealer stands on 17 · 3:2'
			headerRight={
				<StatPill label='Bankroll' value={`$${bankroll}`} />
			}
		>
			<ScrollView
				contentContainerStyle={styles.scroll}
				showsVerticalScrollIndicator={false}
			>
				{/* Table */}
				<View style={styles.table}>
					{/* Dealer */}
					<Text style={styles.handTitle}>
						Dealer
						{round && !playerTurn
							? ` — ${handLabel(round.dealerCards)}`
							: ''}
					</Text>
					<View style={styles.cardRow}>
						{round ? (
							round.dealerCards.map((card, i) => (
								<PlayingCard
									key={`d${i}`}
									card={
										i === 1 && playerTurn
											? undefined
											: card
									}
									overlap={i > 0}
								/>
							))
						) : (
							<PlayingCard animated={false} />
						)}
					</View>

					{/* Player hands */}
					<Text style={styles.handTitle}>You</Text>
					{round ? (
						<View style={styles.handsRow}>
							{round.hands.map((hand, i) => {
								const isActive =
									playerTurn && i === round.activeHand;
								const result = settled
									? round.results[i]
									: null;
								return (
									<View
										key={`h${i}`}
										style={[
											styles.hand,
											isActive && styles.handActive,
										]}
									>
										<View style={styles.cardRow}>
											{hand.cards.map((card, j) => (
												<PlayingCard
													key={`h${i}c${j}`}
													card={card}
													overlap={j > 0}
												/>
											))}
										</View>
										<Text
											style={[
												styles.handValue,
												isBust(hand.cards) &&
													styles.bustText,
											]}
										>
											{handLabel(hand.cards)}
											{round.hands.length > 1
												? ` · $${hand.bet}`
												: ''}
										</Text>
										{result ? (
											<Text
												style={[
													styles.outcomeText,
													{
														color: OUTCOME_TEXT[
															result.outcome
														].color,
													},
												]}
											>
												{
													OUTCOME_TEXT[result.outcome]
														.text
												}
											</Text>
										) : null}
									</View>
								);
							})}
						</View>
					) : (
						<View style={styles.cardRow}>
							<PlayingCard animated={false} />
						</View>
					)}
				</View>

				{/* Net result banner */}
				{settled && netResult !== null ? (
					<Animated.View entering={FadeInUp} style={styles.banner}>
						<Text
							style={[
								styles.bannerText,
								{
									color:
										netResult > 0
											? colors.win
											: netResult < 0
												? colors.lose
												: colors.push,
								},
							]}
						>
							{netResult > 0
								? `+$${netResult}`
								: netResult < 0
									? `-$${-netResult}`
									: 'Even money back'}
						</Text>
					</Animated.View>
				) : null}

				{/* Coach hint */}
				{hint ? (
					<Animated.View entering={FadeIn} style={styles.coachRow}>
						<Text style={styles.coachText}>
							Book play: {ACTION_LABELS[hint.action]}
						</Text>
					</Animated.View>
				) : null}

				{/* Controls */}
				{playerTurn ? (
					<View style={styles.actions}>
						<ActionButton
							label='Hit'
							variant='primary'
							onPress={() => applyAction(hit)}
							style={styles.actionButton}
						/>
						<ActionButton
							label='Stand'
							variant='secondary'
							onPress={() => applyAction(stand)}
							style={styles.actionButton}
						/>
						<ActionButton
							label='Double'
							variant='secondary'
							disabled={!canDouble(round) || !doubleAffordable}
							onPress={() => applyAction(doubleDown)}
							style={styles.actionButton}
						/>
						<ActionButton
							label='Split'
							variant='secondary'
							disabled={!canSplit(round) || !doubleAffordable}
							onPress={() => applyAction(split)}
							style={styles.actionButton}
						/>
					</View>
				) : settled ? (
					<View style={styles.betArea}>
						<ActionButton
							label='New Hand'
							variant='primary'
							onPress={nextHand}
						/>
					</View>
				) : (
					<View style={styles.betArea}>
						<Text style={styles.betLabel}>
							{bet > 0 ? `Bet: $${bet}` : 'Place your bet'}
						</Text>
						<View style={styles.chipRow}>
							{CHIP_VALUES.map((v) => (
								<Chip
									key={v}
									value={v}
									disabled={bet + v > bankroll}
									onPress={() => setBet((b) => b + v)}
								/>
							))}
						</View>
						<View style={styles.betButtons}>
							<ActionButton
								label='Clear'
								variant='ghost'
								small
								disabled={bet === 0}
								onPress={() => setBet(0)}
							/>
							<ActionButton
								label='Deal'
								variant='primary'
								disabled={bet === 0 || bet > bankroll}
								onPress={deal}
								style={styles.dealButton}
							/>
						</View>
						{broke ? (
							<ActionButton
								label="You're broke — reset bankroll"
								variant='danger'
								onPress={resetBankroll}
							/>
						) : null}
					</View>
				)}

				{/* Session stats */}
				<View style={styles.statsRow}>
					<StatPill
						label='Wins'
						value={`${stats.wins}`}
						color={colors.win}
					/>
					<StatPill
						label='Losses'
						value={`${stats.losses}`}
						color={colors.lose}
					/>
					<StatPill
						label='Pushes'
						value={`${stats.pushes}`}
						color={colors.push}
					/>
					<StatPill label='BJs' value={`${stats.blackjacks}`} />
				</View>
				<View style={styles.footerRow}>
					<ActionButton
						label={coach ? 'Coach: ON' : 'Coach: OFF'}
						variant='ghost'
						small
						onPress={() => setCoach((c) => !c)}
					/>
					<Text style={styles.shoeText}>
						{shoe.length} cards left in shoe
					</Text>
				</View>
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
		minHeight: 320,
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
	handsRow: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: spacing.sm,
	},
	hand: {
		padding: spacing.xs,
		borderRadius: radii.md,
		borderWidth: 2,
		borderColor: 'transparent',
	},
	handActive: {
		borderColor: colors.gold,
		backgroundColor: '#ffffff12',
	},
	handValue: {
		color: colors.white,
		fontWeight: '700',
		fontSize: 15,
		marginTop: spacing.xs,
	},
	bustText: {
		color: '#ffb3ac',
	},
	outcomeText: {
		fontWeight: '800',
		fontSize: 14,
		marginTop: 2,
	},
	banner: {
		alignItems: 'center',
		paddingVertical: spacing.sm,
	},
	bannerText: {
		fontSize: 28,
		fontWeight: '900',
	},
	coachRow: {
		alignItems: 'center',
		paddingVertical: spacing.xs,
	},
	coachText: {
		color: colors.info,
		fontWeight: '600',
		fontSize: 14,
	},
	actions: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: spacing.sm,
		marginTop: spacing.md,
		justifyContent: 'center',
	},
	actionButton: {
		minWidth: 150,
		flexGrow: 1,
	},
	betArea: {
		marginTop: spacing.md,
		gap: spacing.md,
	},
	betLabel: {
		color: colors.text,
		fontSize: 18,
		fontWeight: '700',
		textAlign: 'center',
	},
	chipRow: {
		flexDirection: 'row',
		justifyContent: 'center',
		gap: spacing.md,
	},
	betButtons: {
		flexDirection: 'row',
		justifyContent: 'center',
		alignItems: 'center',
		gap: spacing.md,
	},
	dealButton: {
		minWidth: 160,
	},
	statsRow: {
		flexDirection: 'row',
		justifyContent: 'center',
		gap: spacing.sm,
		marginTop: spacing.lg,
	},
	footerRow: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		marginTop: spacing.md,
	},
	shoeText: {
		color: colors.textFaint,
		fontSize: 12,
	},
});
