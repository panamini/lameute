# La Meute

A small deterministic dog-walking chain-reaction puzzle built as a polished browser vertical slice.

The player orders three dogs, sees the spatial consequence before committing, then watches the plan resolve:

**Lola gathers → Simone aligns → Bernard sweeps.**

## Run locally

```bash
npm run dev
```

Open `http://localhost:4173`.

## Verification

```bash
npm run verify
npm run serve:dist
```

The game has no runtime dependency and makes no network request.

## Project map

- `PLAN.md` — product rules and acceptance criteria.
- `AGENTS.md` — permanent implementation constraints.
- `src/model.js` — deterministic board simulation and level solution.
- `src/art.js` — custom layered SVG illustration markup.
- `src/main.js` — planning UI, live preview, execution, game feel, sound, and result flow.
- `src/styles.css` — responsive visual system and animation states.
- `tests/model.test.mjs` — puzzle correctness and unique-solution tests.
