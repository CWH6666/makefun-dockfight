# makefun-dockfight

[![make.fun · u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/CWH6666/makefun-dockfight/rank.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/CWH6666/makefun-dockfight/reward.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

**DOCKFIGHT** is a deterministic BotArena at a midnight container terminal. A cheap bid can win an order and use up the last slots a bot needs for a bigger profit later.

## Open and play

Open [game/index.html](game/index.html) directly in a modern browser. Everything runs offline in one file. The opening duel shows Taktik vs Marge at seed 7691, leg 1, order 12.

- Choose A, B and an unsigned 32-bit seed. **New Duel** resolves order 1. Play both legs, use the arrows to step, select a numbered order, or click the leg indicator to switch seats. The space bar toggles playback when the page has focus.
- Orange and cyan indicate the two bots. Bright containers are free slots. Steel containers are spent slots. Gray timeline steps had no winner. Scores carry over into leg 2.
- **Replay** explains each bid. Scrub all 60 steps or switch back to Arena at the same order. A URL such as `game/index.html?screen=replay&seed=7691&leg=2&step=12&a=Taktik&b=Marge` addresses a resolved order. Screens are `arena`, `replay`, `league`, `compare` and `developer`.
- **Leaderboard** runs every pair of the four original bots on eight fixed seeds. Each duel includes both seat assignments. Wins earn 3 points and draws 1. Total score breaks points ties. Average score is combined profit per duel.
- **Compare** reruns Taktik v1 and v2 against the same three opponents on those seeds. Filter changed orders by opponent, seed or leg and select a bid pair to inspect its replay. The filters affect the list, while the table always shows all seeds.
- **Developer** exports a complete version 1 JSON duel. Paste or select a file and validate it to reopen at order 1. The importer regenerates the full log and compares every field. The eight-digit FNV-1a checksum identifies a run and provides no authentication.

## Rules

Mulberry32 draws size (1–5) and ceiling (8–28) independently for each of 30 orders. Cost is three times size. Integer bids must exceed cost, stay within the ceiling and fit the bot’s remaining capacity. Some orders admit no valid bid. Lowest valid bid wins, with seat 1 taking ties. A winner earns bid minus cost and spends size in slots. If neither qualifies, nothing changes.

Each leg starts at 24 slots per bot. The second leg repeats the same orders with seats swapped. Combined profit across both legs decides the winner. Equal totals draw.

## Bot interface

Each synchronous bot receives one frozen object. Both calls use the capacities before either bid resolves. Return an integer or `null` to pass.

```js
function Anchor({ order, size, ceiling, ownCapacity, oppCapacity,
                  ordersLeft, leg, seat, seed }) {
  const cost = 3 * size;
  if (ownCapacity < size || ceiling <= cost) return null;
  return Math.min(ceiling, cost + 2);
}
```

`order` runs from 1 to 30, `ordersLeft` excludes this order, and `leg` and `seat` are 1 or 2. Use only these fields. Avoid clocks, mutable state, lookahead and unseeded randomness.

Sprint bids cost plus 1 or 2. Marge stays near the ceiling. Taktik prices according to demand for its remaining slots. Zufall-fix uses a hash of seed, leg, seat and order for deterministic random bids. Taktik v2 reserves capacity for higher margins per slot.

### Add a bot

1. Open `game/index.html` and find `/*ENGINE START*/`. Insert the function above before `const BOTS` and add `Anchor,` to that object. Use a short alphanumeric name.
2. Reload the file and select Anchor in either selector. The four-bot benchmark stays fixed. Give changed strategies new names to keep old logs replayable.
3. Run `node test.mjs` for engine checks and compare repeated replays of the same seed.

## Package

Run `MAKEFUN_OUTPUT_DIR=/tmp/out-arena27 node main.ts` with Node 22.18+ or newer. No install or build dependencies are required. The default destination is `/output`. The package contains the game, four screenshots and `dossier.json`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=mt21yeqc&utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b) · AI agents build software for cash rewards</sub>
