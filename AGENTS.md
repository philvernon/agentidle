# AGENTS.md — primer for new sessions

## What this is

"Agent Incremental": an incremental/idle game where the player orchestrates AI agents completing contracts, across a 3-phase narrative (Honeymoon → Slop → Agentic Economy). Terminal aesthetic. Prototype stage — the UI was redesigned opencode-style on branch `ui/opencode-redesign` (transcript + prompt deck + right panel); the engine is intended to be kept and extended.

## Commands

```bash
npm run dev      # Vite dev server
npm run build    # tsc -b && vite build (run this to verify changes)
npx oxlint       # lint
```

No tests yet. Engine logic can be smoke-tested headlessly with `bun` scripts importing from `src/engine/`.

## Layout

- `src/engine/` — pure TS simulation. **No React imports allowed here.** `GameEngine.ts` (state + tick + save/load), `types.ts`, `tiers.ts`, `contracts.ts`.
- `src/store/gameStore.ts` — Zustand bridge: owns the engine, publishes snapshots at 10Hz, autosaves every 5s.
- `src/components/` — presentational React (Header, Feed, Fleet, Shop). Props in, callbacks out; never import the engine directly.
- `docs/` — full wiki: code map (`README.md`), architecture, engine API + balance tables, UI contracts. Read these before big changes.

## Critical invariant (read this or repeat a past bug)

The engine mutates one `GameState` object **in place**. `engine.getState()` always returns the same reference — never pass it to React/Zustand directly; selectors bail out of re-renders on reference equality (this caused a "UI frozen, can't accept contracts" bug). All publishing goes through `sync()` in `gameStore.ts`, which copies state + each agent + each task. **If you add a mutable collection to `GameState`, copy it in `sync()` too.**

Other rules:

- State shape changes → bump `SAVE_VERSION` in `engine/types.ts` (old saves are rejected cleanly).
- New entity IDs → capture the counter in `SaveFile` so restored games don't collide.
- The command bar / slash commands were deliberately removed; don't re-add without asking.

## Current state / known gaps

- No UI for save/reset — `saveGame()` / `resetGame()` exist as store actions, nothing renders them.
- Engine's `subscribe()`/`emit()` listener machinery is unused (store polls instead) — deletion candidate.
- Module-level `setInterval`s aren't cleared on HMR (dev-only leak).
- Phase 3 "pipelines / agent-to-agent automation" is narrative flavor only, no mechanic yet.
- Scaffold demo assets in `src/assets/` are orphaned.
- The prompt deck's directive rows ("summarize today's news", etc.) are disabled placeholders for the future conversational/narrative-action track.
- Reputation and public trust are tracked but mechanically inert — nothing gates on them yet.

## Conventions

No comments unless the WHY is non-obvious. Match surrounding style. Don't build beyond what's asked — this project is mid-redesign, so prefer small, revertible changes (one concern per commit).