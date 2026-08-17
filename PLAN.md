# LA MEUTE — PRODUCT PLAN

## Premise

A tiny deterministic puzzle about orchestrating three highly opinionated dogs so their instincts prepare one spectacular leash accident.

## Player fantasy

The player is not the victim of a chaotic simulation. They are the mischievous planner who understands each dog, prepares the street, presses **Lancer la meute**, and watches a readable chain reaction they caused.

## Objective

Knock down all six pedestrians with Bernard’s final leash sweep.

## Core loop

1. Inspect the complete board.
2. Add Lola, Simone, and Bernard to three visibly numbered slots.
3. Read the live spatial preview: pedestrians physically move, arrows show causes, and Bernard’s projected sweep updates.
4. Reorder until the expected consequence is convincing.
5. Execute the complete sequence.
6. Read the result, adjust the order, and replay immediately.

## Controls

- Mouse/touch: tap a dog to add/remove it; tap a filled slot to remove; use the large swap controls to reorder; press the execution button.
- Keyboard: `1`, `2`, and `3` add/remove Lola, Simone, and Bernard. `Backspace` removes the latest dog.
- All controls expose visible focus states and accessible names.

## Meaningful decision

The only perfect order is:

**Lola → Simone → Bernard**

Lola pulls two admirers into Simone’s bark zone. Simone shifts those two plus two nearby pedestrians into Bernard’s sweep. Bernard converts the prepared arrangement into the six-person payoff.

The order is causal rather than arbitrary:

- Simone before Lola cannot move Lola’s two admirers.
- Bernard before either setup dog spends the one sweep too early.
- Actions after Bernard cannot retroactively change the sweep.

## Success / failure

- Success: all six pedestrians are visibly knocked down.
- Failure: the result states how many were reached and explains which setup arrived too late.
- Retry friction is minimal: preserve the current queue, adjust it, or replay the same sequence.

## Progression

This milestone deliberately contains one level only. It validates the emotional core before adding Milo, whistle/recall, new boards, or more rules.

## Visual direction

- Premium casual board-game/diorama presentation.
- Warm cream pavement, muted urban colors, restrained coral/teal/amber accents.
- Custom layered SVG silhouettes for dogs, pedestrians, and street dressing.
- Gameplay communicated through physical movement, route arrows, floor-state color, leash geometry, and impact animation rather than debug-heavy panels.
- Desktop-first layout with a mobile-safe stacked version.

## Technical direction

- Static browser application.
- Native HTML, CSS, JavaScript modules, and SVG.
- No backend, account, database, network call, asset pipeline, or runtime dependency.
- Pure deterministic simulation in `src/model.js`, rendered and animated by `src/main.js`.
- Node’s built-in test runner verifies the authored puzzle and unique perfect ordering.

## Vertical slice

One environment, six pedestrians, Lola, Simone, Bernard, three queue slots, deterministic live preview, animated execution, success/failure, and instant replay.

## Milestones and acceptance criteria

### 1. White-box logic

- Every order produces a deterministic result.
- Lola and Simone visibly change pedestrian positions.
- Bernard hits pedestrians by geometric distance to the leash sweep.
- The intended order is programmatically verified and is the only 6/6 solution.

### 2. Planning UX

- Empty order slots are obvious.
- Dog selection, removal, and swapping are discoverable.
- Every planning action immediately changes the board preview.
- Standing, moved, predicted-hit, and actually-down states are distinct.

### 3. Execution and game feel

- Lola: notice → hearts → pedestrian approach → happy reaction.
- Simone: anticipation → bark wave → directional recoil → proud reaction.
- Bernard: food notice → crouch → charge → taut leash → sequential impacts → food/victory.
- Failure is attributable to the chosen order.
- Restart does not reload the page.

### 4. Product quality

- The game works at desktop and narrow mobile viewport sizes.
- Focus, keyboard, contrast, touch targets, and reduced-motion behavior are preserved.
- `npm test`, `npm run check`, and `npm run build` pass.
- A real browser run covers planning, major order outcomes, execution, result, adjustment, replay, resize, and repeated restart.
