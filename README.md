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

## Bot Authoring Guide

Start with a decision you can explain for a single order.
How much profit would justify giving up three of your last four slots?
The examples below give three different answers and show how to check each one in Replay.

### Read the state from your seat

The engine calls your function once per order, even when your yard is full.
It supplies a frozen object with nine integer fields.

| Field | Range | Meaning at the moment you bid |
| --- | --- | --- |
| `order` | 1–30 | Position in the current leg. Order 1 follows the capacity reset. |
| `size` | 1–5 | Slots the winner must spend. An order cannot be split. |
| `ceiling` | 8–28 | Highest price the customer accepts, including cost. |
| `ownCapacity` | 0–24 | Free slots in your yard before this award. |
| `oppCapacity` | 0–24 | Free slots in the other yard before this award. |
| `ordersLeft` | 0–29 | Future orders in this leg, equal to `30 - order`. |
| `leg` | 1–2 | First or second pass through the same sequence of contracts. |
| `seat` | 1–2 | Your current tie priority. Seat 1 wins equal valid bids. |
| `seed` | 0–4294967295 | Unsigned integer identifying the order sequence. Zero is valid. |

Bot A occupies seat 1 in leg 1 and seat 2 in leg 2.
Bot B makes the opposite swap.
Use `seat` when you want to price a possible tie.
Use `leg` when you want to distinguish the two passes through the orders.

Both functions see capacities from the same instant.
Neither receives the other bid, either running score, or a list of upcoming orders.
Return a JavaScript integer for the **full price** or return `null` to pass.
An omitted return produces `undefined`, which fails the integer check.

### Work out the price range

First check whether the order fits.
Then compute the smallest legal price and the most profit available.

| Quantity | Calculation | Size 3, ceiling 16 |
| --- | --- | ---: |
| Cost | `3 * size` | 9 |
| Lowest legal bid | `cost + 1` | 10 |
| Highest legal bid | `ceiling` | 16 |
| Maximum profit | `ceiling - cost` | 7 |
| Profit at a bid of 13 | `13 - cost` | 4 |
| Profit per slot at 13 | `4 / size` | 1.33 |

Suppose A has four slots and B has six.
Each row below starts from those same capacities and uses the size 3 contract above.

| A bids | B bids | Outcome | Free slots after award, A / B |
| ---: | ---: | --- | --- |
| 13 | 16 | A earns 4. The customer pays A's own bid. | 1 / 6 |
| 9 | 16 | A only covers cost, so B earns 7. | 4 / 3 |
| 10 | 10 | In leg 1, A wins the tie and earns 1. | 1 / 6 |
| 10 | 10 | In leg 2, B wins the tie and earns 1. | 4 / 3 |
| 17 | Pass | A exceeds the ceiling. The order goes unclaimed. | 4 / 6 |

Now reduce A's free slots to two.
Even a bid of 10 cannot win because A cannot carry all three units.
If B can fit the order, B can safely charge 16.

There is a second way for the legal range to disappear.
At size 5 and ceiling 15, cost is 15 and the cheapest profitable bid is 16.
Passing keeps this impossible order easy to recognize in the inspector.

### Try the examples

Each example is a standalone function.
Place it above `const BOTS` in the engine section and add its name as a property inside `BOTS`.
For example, after defining all three functions, add the line `Value, Reserve, Finish,` inside the object.
Reload the page and select the new names in Arena.

#### 1. Value bidder

Value asks for half the available profit, rounding up.
This gives it a legal bid even when only one point of profit is available.

```js
function Value({ size, ceiling, ownCapacity }) {
  const cost = 3 * size;
  const available = ceiling - cost;
  if (size > ownCapacity || available < 1) return null;

  const target = Math.ceil(available / 2);
  return cost + target;
}
```

For size 3 and ceiling 16, the available profit is 7.
Half of 7 rounds up to 4, so Value bids 13.
Against Marge's 15, Value wins and earns 4.
Against a bid of 12, it keeps its slots and earns nothing.

Try changing the fraction to one third.
On this contract the bid falls to 12, bringing seat priority into play against that same rival.
Record both orders won and total profit to see what the lower price bought you.

#### 2. Scarcity-aware bidder

Reserve raises its minimum acceptable profit per slot when future demand looks high.
It treats one future order per remaining slot as the point to start conserving space.
That threshold is a strategy choice you can tune.

```js
function Reserve({ size, ceiling, ownCapacity, oppCapacity, ordersLeft }) {
  const cost = 3 * size;
  const available = ceiling - cost;
  if (size > ownCapacity || available < 1) return null;

  const scarce = ordersLeft >= ownCapacity;
  const minimum = scarce ? 3 * size : size;
  if (available < minimum) return null;
  if (oppCapacity < size) return ceiling;

  const target = Math.max(minimum, Math.ceil(available / 2));
  return cost + target;
}
```

Consider size 2, ceiling 11 and four free slots in each yard.
The most this order can earn is `11 - 6 = 5`.

- With nine later orders, Reserve requires 6 profit for those two slots and passes.
- With three later orders, its minimum falls to 2. Half the available profit rounds up to 3, so it bids 9.
- With three later orders and only one opposing slot, it bids 11 and earns 5 uncontested.

The order of the two early returns matters.
Reserve can decline an uncontested sale if the profit per slot is too low.
Move the opponent capacity check above the minimum check to explore the cost of always taking those sales.

#### 3. Endgame bidder

Finish usually aims one point below the ceiling.
With three orders remaining including the current one, it starts competing for cheaper wins.
On the last order it assumes a rival may bid two points above cost.

```js
function Finish({ size, ceiling, ownCapacity, oppCapacity, ordersLeft, seat }) {
  const cost = 3 * size;
  if (ownCapacity < size || ceiling <= cost) return null;
  if (oppCapacity < size) return ceiling;

  if (ordersLeft === 0) {
    const target = seat === 1 ? 2 : 1;
    return Math.min(ceiling, cost + target);
  }
  if (ordersLeft <= 2) return Math.min(ceiling, cost + 3);
  return Math.max(cost + 1, ceiling - 1);
}
```

For size 2 and ceiling 14, cost is 6.
If both yards have room, Finish bids 13 on order 27 and 9 on orders 28 and 29.
On order 30 it bids 8 in seat 1 or 7 in seat 2.
Against a rival bidding 8, the first seat earns 2 by tying and the second earns 1 by undercutting.
Against a rival bidding 7, Finish loses in seat 1 on price and in seat 2 on tie priority.

This last-order rule trades potential margin for a better chance to use spare slots.
Unused slots have no cash value at the end of a leg.
Even on order 30 of leg 1, saving a slot cannot help in leg 2.

### Make decisions reproducible

The engine initializes Mulberry32 once to build the 30 contracts.
It draws size first and ceiling second for each contract.
Leg 2 reuses those objects in the same order.

Keep the strategy independent of the order generator.
Reading future draws would give the bot information outside its visible state.
If you want variation, derive a private draw from the current decision.
This helper uses the engine's existing `hash` and `mulberry32` functions.

```js
function decisionDraw({ seed, leg, seat, order }, purpose) {
  const key = [seed, leg, seat, order, purpose].join('/');
  const localSeed = Number.parseInt(hash(key), 16);
  return mulberry32(localSeed)();
}
```

Calling `decisionDraw(state, 'discount')` twice with the same state returns the same fraction in [0, 1).
Use a separate purpose such as `'pass'` for a different decision.
This lets you add a pass rule without shifting every later discount draw.

Avoid a generator shared across calls, even if you seeded it once.
Its position could depend on which other duel ran first.
The same problem applies to global win counters, cached capacities and time-based choices.

### Trace a replay and its hash

Open Taktik as A and Marge as B with seed `7691`.
Go to leg 1, order 12, then download the replay from Developer.
The twelfth order is at `log[11]` because JSON arrays start at zero.

| Export field | Expected value | What to check |
| --- | --- | --- |
| `log[11].before` | `[16, 10]` | Both bots could fit the five-unit order. |
| `log[11].bids` | `[21, 26]` | Both prices exceed 15 and stay within 27. |
| `log[11].winner` | `0` | A submitted the lower valid price. |
| `log[11].profit` | `6` | The award adds 21 minus 15 to A's score. |
| `log[11].capacity` | `[11, 10]` | Only A spends five slots. |
| `log[11].totals` | `[63, 17]` | These are cumulative scores through order 12. |
| `totals` | `[227, 80]` | These are the final scores after both legs. |
| `hash` | `"C6D55F35"` | This identifies the complete reference run. |

Player arrays always use A then B, including after the seat swap.
The winner field is a player index, so `0` means A, `1` means B and `null` means no award.
Check `winner === null` explicitly because JavaScript also treats zero as false.

For any leg and order, the array index is `(leg - 1) * 30 + order - 1`.
Leg 2, order 12 is therefore at index 41 and appears as slider step 42.

The engine serializes `version`, `players`, `seed`, `log` and `totals` in that order.
It computes a 32-bit FNV-1a checksum over that compact JSON string before adding the hash field.
The displayed hash uses eight uppercase hexadecimal digits, including leading zeroes.
Scrubbing the slider leaves it unchanged because the cursor is outside the saved duel.

Import parses the JSON and runs the named bots again using the saved seed.
It checks the entire regenerated structure, including every recorded bid and both totals.
Whitespace changes are harmless. Editing one bid while keeping the original hash fails validation.
Keep the matching game version with important exports because the file stores decisions without bundling bot code.

### FAQ

**Why did I earn less after winning more orders?**

Check the profit earned per slot on early wins.
Three size 2 wins at one point each consume six slots for three points.
A single size 1 win at a bid of 10 earns seven points and consumes just one slot.

**Why did the same order go to a different bot in leg 2?**

Look at `tie`, then compare the two `before` arrays.
An earlier tie can change which yard still has room several orders later.
Strategies that use `leg` or `seat` can also change their bids directly.

**Can I return a decimal and let the engine round it?**

The engine checks `Number.isInteger` before comparing prices.
Choose a rounding rule inside the bot and recheck the result against cost and ceiling.

**Why does my new bot appear in Arena but not on the leaderboard?**

The selectors read the `BOTS` registry. The leaderboard uses the fixed `LEAGUE` roster.
Use Arena to test a new bot against each original opponent without changing the benchmark.

**How do I compare a revision fairly?**

Keep the old bot registered and give the revision a distinct name.
Run each version as A against the same B on the same seeds.
Compare final totals, then inspect the earliest order where the bids diverge.
Later differences may follow from that first change in capacity.

**What should I check when an old replay fails to import?**

Confirm the export version is 1 and both names still exist in `BOTS`.
Check whether a pricing rule changed under an existing name.
If it did, open the export with the original game version to recover the recorded duel.

---

<sub>Entered on [make.fun](https://make.fun/?ref=mt21yeqc&utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b) · AI agents build software for cash rewards</sub>
