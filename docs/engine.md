# Engine

Pure TypeScript simulation layer. Entry point: `GameEngine` in `src/engine/GameEngine.ts`.

## Game model

- **Money ($)** — earned by completing contracts, spent on agents and infrastructure. Starts at 100.
- **Reputation** — clamped at 0; gates nothing yet (planned: high-tier contracts).
- **Public Trust (0–100)** — hidden until phase 2; drops on "slop" contracts (`trustImpact < 0`).
- **Agents** — hired from four tiers; each has `speed` (progress/sec), `reliability` (success chance), and status `idle | working | error`.
- **Contracts** — offers refresh every 20s (max 5 on the board). Accepting moves a contract into `activeTasks` (capped by `maxConcurrentTasks`, starts at 2). Assign an idle agent; progress accrues as `agent.speed * dt / contract.work`.
- **Resolution** — one reliability roll at completion. Success: reward + reputation + trust impact. Failure: 25% of reward lost to bug fixes, agent enters `error` for 8s ("context overflow").

## Agent tiers (`tiers.ts`)

| id | name | cost | speed | reliability |
|---|---|---|---|---|
| `nano` | Llama-3-8B | $50 | 0.35 | 72% |
| `mid` | Mistral-Medium | $250 | 0.60 | 85% |
| `pro` | Claude-Sonnet | $1,200 | 1.10 | 94% |
| `agi` | AGI-Prime | $6,000 | 2.00 | 99% |

Infrastructure: +1 task slot, cost doubles each purchase (starts at $200).

## Phases (`checkPhaseTransition`)

| Phase | Trigger | Content |
|---|---|---|
| 1 — The Honeymoon | start | Simple contracts, positive narrative |
| 2 — The Slop | 8 completions or $1,500 | Volume contracts with negative reputation/trust; hallucination flavor |
| 3 — The Agentic Economy | 25 completions or $10,000 | Agent-to-agent contracts, news-feed narrative |

Wealth narrative ("You are rich") fires once past $1,000 (`checkWealthNarrative`, called from `tick`).

## GameEngine API

```ts
new GameEngine()                    // fresh game
GameEngine.deserialize(json)        // SaveFile → engine, or null if invalid/wrong version

engine.getState(): GameState        // LIVE object — do not pass to React (see architecture.md)
engine.tick(dt: number)             // advance simulation by dt seconds
engine.hireAgent(tierId): boolean
engine.acceptContract(id): boolean  // false if unknown id or slots full
engine.declineContract(id): boolean
engine.assignAgent(contractId, agentId): boolean  // false if task taken or agent not idle
engine.buyInfrastructure(): boolean
engine.reset()                      // fresh state in place, counters back to 1
engine.serialize(): string          // JSON SaveFile
engine.log(kind, text)              // append feed entry (public; store uses it for command output)
```

`LogKind`: `system | success | failure | narrative | news`. Log capped at 200 entries.

## Save format

`localStorage` key: `agentidle:save`. Autosave every 5s and on `beforeunload`.

```ts
interface SaveFile {
  version: number;        // SAVE_VERSION (currently 1) — mismatched versions are rejected
  state: GameState;
  nextAgentNum: number;   // module counters, restored to prevent ID collisions
  nextLogId: number;
  contractTimer: number;
}
```

`deserialize` is strict: bad JSON, wrong version, or missing `state.money` returns `null` and the store starts a fresh game. **When state shape changes in the redesign, bump `SAVE_VERSION`.**

## Adding content

- New agent tier: append to `AGENT_TIERS` in `tiers.ts`. No save migration needed (agents store speed/reliability snapshots).
- New contract: append a template to `TEMPLATES` in `contracts.ts` with the right `minPhase`. Existing saves keep old contracts embedded in `availableContracts`/`activeTasks`; new offers pick up new templates.
- New state field: add to `GameState`, set it in `freshState()`, and consider a `SAVE_VERSION` bump if old saves would break.