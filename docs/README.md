# Agent Incremental — Code Wiki

Incremental/idle game: you are an Orchestrator running a fleet of AI agents that complete contracts for money and reputation, across a three-phase narrative about automation. Terminal/CLI aesthetic.

## Quick start

```bash
npm install
npm run dev      # Vite dev server
npm run build    # tsc -b && vite build
npx oxlint       # lint
```

Stack: Vite 8 + React 19 + TypeScript, Zustand (state bridge), Tailwind v4 (`@tailwindcss/vite`). No backend; saves live in `localStorage`.

## Code map

| Path | Lines | Role |
|---|---|---|
| `src/engine/types.ts` | 74 | All shared types: `GameState`, `Agent`, `Contract`, `ActiveTask`, `LogEntry`, `SaveFile`, `SAVE_VERSION` |
| `src/engine/tiers.ts` | 13 | The four agent tiers (`AGENT_TIERS`) and `getTier()` lookup |
| `src/engine/contracts.ts` | 50 | Contract templates (phase-gated) + `generateContract()` / `initialContracts()` |
| `src/engine/GameEngine.ts` | 276 | Core simulation: state, `tick()`, commands, phase transitions, save/load/reset. Pure TS — no React imports |
| `src/store/gameStore.ts` | 136 | Zustand store: engine instance, `sync()` snapshot publisher, tick + autosave intervals, slash-command router |
| `src/App.tsx` | 41 | Layout shell: Header, three panels, CommandBar |
| `src/components/Header.tsx` | 33 | Money / reputation / trust readout + phase banner |
| `src/components/Feed.tsx` | 43 | Scrolling system log (left panel), auto-scrolls on new entries |
| `src/components/Fleet.tsx` | 104 | Active tasks with assign buttons + agent roster with progress bars (center panel) |
| `src/components/Shop.tsx` | 108 | Tabbed HIRE / CONTRACTS / INFRA panel (right) |
| `src/components/CommandBar.tsx` | 26 | `orchestrator>` text input |

## Docs

- [architecture.md](architecture.md) — layering, data flow, the mutation/sync invariant
- [engine.md](engine.md) — GameEngine API, game constants, balance tables, save format
- [ui.md](ui.md) — store actions, slash commands, component contracts