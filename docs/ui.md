# UI Layer

React presentation layer. All state flows through the Zustand store in `src/store/gameStore.ts`; components are presentational and receive data + callbacks via props.

## Store (`gameStore.ts`)

```ts
useGameStore((s) => s.state)   // GameState snapshot (fresh reference every sync)

// Actions (all call the engine, then sync()):
saveGame()          // write localStorage now
resetGame()         // engine.reset() + clear save
hireAgent(tierId): boolean
acceptContract(id)
declineContract(id)
assignAgent(contractId, agentId)
buyInfrastructure()
runCommand(input)   // slash-command router
```

Module side effects (created once at import):

- 100ms interval: `engine.tick(0.1)` + `sync()`
- 5s interval: autosave to `localStorage`
- `beforeunload`: final autosave
- Init: loads save via `GameEngine.deserialize`, falls back to new game

## Slash commands (`runCommand`)

| Command | Effect |
|---|---|
| `/hire <tier>` | tier is `nano` \| `mid` \| `pro` \| `agi`; logs usage on failure |
| `/accept <id>` | id shown on contract cards, e.g. `/accept c3` |
| `/decline <id>` | remove an offer |
| `/infra` | buy a task slot |
| `/status` | log money / rep / trust / agents / phase |
| `/save` | manual save |
| `/reset` | wipe save and restart (no confirmation) |
| `/help` | list commands |

Unknown commands log an error. Commands that fail inside the engine (e.g. accepting with full slots) surface as feed log entries, not UI errors.

## Components

All components are pure props-in/callbacks-out; none read the store directly except `App`.

- **`App.tsx`** — grid layout: Feed (left) / Fleet (center) / Shop (right), Header on top, CommandBar at bottom. Subscribes to `s.state` once and passes slices down.
- **`Header`** — money, reputation, public trust (trust only rendered from phase 2), phase name banner.
- **`Feed`** — renders `state.log`. Color/prefix per `LogKind` (`KIND_STYLES` / `KIND_PREFIX` maps). Auto-scrolls via a ref at the bottom; effect depends on the last entry's id (not `log.length`, which stops changing at the 200-entry cap).
- **`Fleet`** — two sections: ACTIVE TASKS (progress bar when assigned; idle-agent assign buttons when not) and AGENTS (status + progress per agent, tier name via `getTier`).
- **`Shop`** — local `useState` tab state (`hire | contracts | infra`). Contract cards show `[id]`, title, reward, description, rep/trust deltas, ACCEPT/DECLINE. Hire buttons disable when unaffordable.
- **`CommandBar`** — controlled input; submits on Enter, clears after dispatch.

## Styling

Tailwind v4 with CSS variables defined in `src/index.css`:

| Variable | Use |
|---|---|
| `--term-bg` / `--term-panel` | backgrounds |
| `--term-border` | panel borders |
| `--term-green` | primary text (terminal phosphor) |
| `--term-dim` | secondary/muted text |
| `--term-amber` | money, narrative events |
| `--term-red` | failures, errors |
| `--term-cyan` | news, reputation |

Monospace stack throughout; 13px base. No component library.

## Conventions for new UI

- Never import the engine from a component — go through store actions.
- Never mutate `state` props; dispatch an action instead.
- New log message types: extend `LogKind` in `engine/types.ts` and add entries to `KIND_STYLES`/`KIND_PREFIX` in `Feed.tsx`.