# Agent Incremental

An incremental/idle game where you play the **Orchestrator**: hire AI agents, assign them contracts, earn money and reputation, and watch a three-phase story about society's reliance on automated systems unfold through system logs. The UI mimics a terminal-based AI assistant.

## Play

```bash
npm install
npm run dev
```

Hire an agent, accept a contract from the right panel, assign it in the center panel, and collect the money. Type `/help` in the command bar for keyboard commands (`/hire`, `/accept`, `/status`, ...). Progress autosaves to localStorage every 5 seconds; `/reset` starts over.

## Phases

1. **The Honeymoon** — simple coding gigs, everyone's excited about AI.
2. **The Slop** — volume contracts, hallucination spikes, a Public Trust meter that drops.
3. **The Agentic Economy** — agents trading with agents; you're no longer the fastest decision-maker in the loop.

## Architecture

Two layers, strictly separated:

- **`src/engine/`** — pure TypeScript game simulation (state, tick loop, contracts, save/load). Zero React imports.
- **`src/store/gameStore.ts`** — Zustand bridge: owns the engine instance, publishes snapshots at 10Hz, routes slash commands.
- **`src/components/`** — presentational React: Header, Feed (log), Fleet (agents/tasks), Shop (hire/contracts/infra), CommandBar.

## Docs

Full wiki in [`docs/`](docs/):

- [Code map](docs/README.md) — every file and what it does
- [Architecture](docs/architecture.md) — data flow and the mutation/sync invariant
- [Engine](docs/engine.md) — API reference, balance tables, save format
- [UI](docs/ui.md) — store actions, commands, component contracts

## Stack

Vite 8 · React 19 · TypeScript · Zustand · Tailwind v4 · oxlint