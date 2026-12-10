# Architecture

## Layers

```
┌─────────────────────────────────────────────┐
│ UI (React)                                  │
│  App → Transcript / PromptBox / RightPanel  │
│         ▲ reads state    │ dispatches       │
│         │                ▼ actions          │
│  gameStore.ts (Zustand)                     │
│   - holds snapshot of engine state          │
│   - owns tick + autosave intervals          │
└───────────────┬─────────────────────────────┘
                │ engine.tick() / commands
┌───────────────▼─────────────────────────────┐
│ Engine (pure TypeScript, no React)          │
│  GameEngine — state, simulation, save/load  │
│  types.ts / tiers.ts / contracts.ts         │
└─────────────────────────────────────────────┘
```

The engine never imports React. The UI never mutates game state directly; it calls store actions, which call engine methods.

## Data flow per tick (100ms)

1. `gameStore` interval calls `engine.tick(0.1)`.
2. Engine mutates its single in-place `GameState`: recovers errored agents, advances task progress, resolves completed tasks (success/failure roll), refreshes contract offers, checks phase + wealth narrative triggers.
3. Store `sync()` publishes a snapshot to Zustand: shallow copy of state plus per-element copies of `agents` and `activeTasks`.
4. React components subscribed via `useGameStore((s) => s.state)` re-render.

## The mutation/sync invariant (important)

The engine mutates one `GameState` object in place for performance and simplicity. This means:

- `engine.getState()` always returns the **same object reference**. Never hand it to React/Zustand directly — reference equality makes selectors bail out of re-renders (this caused the original "can't accept a contract" bug).
- All publishing goes through `sync()` in `gameStore.ts`, which copies every level components read: top-level state, each `Agent`, each `ActiveTask`.
- If you add `React.memo` or `useMemo` on nested game objects, this invariant is what keeps them correct. If you add a new mutable collection to `GameState`, copy it in `sync()` too.

Longer-term alternative (not done): make the engine emit immutable snapshots on change and subscribe Zustand directly, removing `sync()` entirely. The opencode-style UI redesign kept the polling + `sync()` model.

## ID generation

`nextAgentNum`, `nextLogId` (engine) and `nextId` (contracts) are module-level counters. They are captured in save files and restored on load so IDs never collide across sessions. Any new entity type with an ID counter must be added to `SaveFile`.

## Known gaps / future work

- Engine's `subscribe()`/`emit()` listener machinery is unused (store polls instead) — candidate for deletion or adoption.
- Module-level `setInterval`s are not cleared on HMR; dev sessions accumulate orphaned tick loops.
- No UI for save/reset yet — `saveGame()` / `resetGame()` exist as store actions but nothing renders them.
- Pipelines / agent-to-agent automation (phase 3 mechanic) is narrative-only so far.