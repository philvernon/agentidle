import type { GameState } from '../engine/types';

const PHASE_NAMES: Record<GameState['phase'], string> = {
  1: 'Honeymoon',
  2: 'The Slop',
  3: 'Agentic Economy',
};

export function PromptBox({ state }: { state: GameState }) {
  return (
    <div className="shrink-0 border-t border-ctp-surface0">
      <div className="m-3 mb-1 border-l-2 border-ctp-mauve bg-ctp-surface0 px-4 py-3">
        <span className="cursor-blink inline-block h-4 w-2 bg-ctp-text align-middle" />
        <div className="mt-1 text-ctp-mauve">
          {PHASE_NAMES[state.phase]} · AgentIdle · phase {state.phase}/3
        </div>
      </div>
      <div className="flex items-center justify-between px-4 pb-2 text-ctp-overlay0">
        <span>········ orchestrator online</span>
        <span>
          ${Math.round(state.money).toLocaleString()} · rep {state.reputation}
          {state.phase >= 2 && <> · trust {Math.round(state.publicTrust)}%</>}
        </span>
      </div>
    </div>
  );
}