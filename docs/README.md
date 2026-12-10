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
| `src/store/gameStore.ts` | 96 | Zustand store: engine instance, `sync()` snapshot publisher, tick + autosave intervals |
| `src/App.tsx` | 35 | Layout shell: transcript column + right panel |
| `src/components/Transcript.tsx` | 128 | opencode-style conversation log + contract offer blocks with accept/decline buttons |
| `src/components/RightPanel.tsx` | 240 | Fleet \| Shop tabbed panel: tasks, agent roster, hire, infrastructure |
| `src/components/PromptBox.tsx` | 37 | Decorative opencode prompt box (blinking cursor) + status footer |

## Docs

- [architecture.md](architecture.md) — layering, data flow, the mutation/sync invariant
- [engine.md](engine.md) — GameEngine API, game constants, balance tables, save format
- [ui.md](ui.md) — store actions, component contracts