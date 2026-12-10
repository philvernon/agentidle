# UI Layer

React presentation layer, styled after the opencode TUI: a conversation transcript on the left, a tabbed right panel, and a decorative prompt box at the bottom. All state flows through the Zustand store in `src/store/gameStore.ts`; components are presentational and receive data + callbacks via props.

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
```

`saveGame()` / `resetGame()` exist as store actions but no UI renders them yet.

Module side effects (created once at import):

- 100ms interval: `engine.tick(0.1)` + `sync()`
- 5s interval: autosave to `localStorage`
- `beforeunload`: final autosave
- Init: loads save via `GameEngine.deserialize`, falls back to new game

## Components

All components are pure props-in/callbacks-out; none read the store directly except `App`.

- **`App.tsx`** — flex layout: transcript column (Transcript + PromptBox) left, RightPanel right. Subscribes to `s.state` once and passes slices down.
- **`Transcript`** — narrative-forward log stream in a centered reading column. Narrative = readable paragraph, news = quiet blockquote, mechanical events (system/success/failure) = small muted one-liners with timestamps (success/failure get a subtle tint). Auto-scrolls via a ref at the bottom; effect depends on the last entry's id (not `log.length`, which stops changing at the 200-entry cap).
- **`RightPanel`** — local `useState` tab state (`fleet | shop`). Fleet: active tasks (progress bar when assigned, idle-agent assign buttons when not) + agent roster with status. Shop: hire tier buttons (disabled when unaffordable) + infrastructure upgrade.
- **`PromptBox`** — the bottom console deck: one opencode-style text box (mauve left accent bar, flat surface background, no outline borders) with two columns inside. Left: conversational directives (roadmap narrative actions, rendered as disabled "soon" rows). Right: contract offers as flat block buttons in a grid — click to select (brighter bg + lavender title), then accept/decline below act on the selection. Plain status footer with phase name and money / reputation (trust only from phase 2).

## Styling

Tailwind v4 with the Catppuccin Mocha palette via `@catppuccin/tailwindcss` (`@import "@catppuccin/tailwindcss/mocha.css"` in `src/index.css`). Use `ctp-*` color utilities (`bg-ctp-base`, `text-ctp-mauve`, etc.). Monospace stack throughout; 13px base. No component library.

## Conventions for new UI

- Never import the engine from a component — go through store actions.
- Never mutate `state` props; dispatch an action instead.
- New log message types: extend `LogKind` in `engine/types.ts` and add a branch to `LogLine` in `Transcript.tsx`.