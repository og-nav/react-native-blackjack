# Blackjack Trainer

A React Native (Expo) app for learning to play blackjack well: play full hands
against a dealer, drill basic strategy until it's muscle memory, and practice
Hi-Lo card counting.

## Features

- **Play** — a complete blackjack game: chip betting, a persisted bankroll,
  hit / stand / double / split (including re-splits and split-ace rules),
  dealer AI that stands on 17, 3:2 blackjack payouts, and an optional coach
  that shows the book play for every decision.
- **Strategy Trainer** — random hands with instant feedback, an explanation of
  *why* the book play is right, and persistent accuracy + streak stats.
- **Card Counting** — cards flash by at your chosen speed (1–4 decks); enter
  your running count at the end and see how close you were. Includes a Hi-Lo
  quick reference.
- **Strategy Chart** — the full multi-deck basic strategy chart (hard totals,
  soft totals, pairs) rendered natively and color-coded. The trainer and the
  in-game coach are driven by this exact chart, so everything always agrees.

## Tech

- Expo SDK 54 · React Native 0.81 · React 19 · TypeScript (strict)
- React Navigation 7 (bottom tabs), Reanimated 4, AsyncStorage for persistence
- All game logic lives in pure TypeScript under `src/game/` with a Jest test
  suite (`npm test`): deck/shoe handling, hand evaluation, the full basic
  strategy engine, Hi-Lo counting, and the round state machine with payouts.

## Getting started

```bash
npm install
npm start          # Expo dev server; press i / a / w for iOS / Android / web
```

Other scripts:

```bash
npm test           # run the game-logic test suite
npm run typecheck  # TypeScript, strict mode
```

## Project layout

```
src/
  game/        pure game logic (no React) + __tests__/
  components/  reusable UI: cards, chips, buttons, stat pills
  screens/     Play, Trainer, Counting, Chart
  state/       usePersistentState (AsyncStorage-backed useState)
  theme.ts     colors, spacing, typography
```

## House rules used

6-deck shoe, dealer stands on all 17s, blackjack pays 3:2, double on any two
cards, double after split allowed, re-split up to 4 hands, split aces get one
card each, no insurance or surrender.
