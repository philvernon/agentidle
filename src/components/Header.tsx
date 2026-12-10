import type { GameState } from '../engine/types';

const PHASE_NAMES: Record<number, string> = {
  1: 'THE HONEYMOON',
  2: 'THE SLOP',
  3: 'THE AGENTIC ECONOMY',
};

export function Header({ state }: { state: GameState }) {
  return (
    <header className="flex items-center justify-between border-b border-[var(--term-border)] px-4 py-2">
      <div className="tracking-widest">
        AGENT<span className="text-[var(--term-dim)]">//</span>INCREMENTAL
        <span className="ml-3 text-xs text-[var(--term-amber)]">PHASE {state.phase}: {PHASE_NAMES[state.phase]}</span>
      </div>
      <div className="flex gap-6 text-sm">
        <span>
          $<span className="text-[var(--term-amber)]">{Math.floor(state.money).toLocaleString()}</span>
        </span>
        <span>
          REP <span className="text-[var(--term-cyan)]">{state.reputation}</span>
        </span>
        {state.phase >= 2 && (
          <span>
            TRUST{' '}
            <span className={state.publicTrust < 50 ? 'text-[var(--term-red)]' : 'text-[var(--term-green)]'}>
              {Math.round(state.publicTrust)}%
            </span>
          </span>
        )}
      </div>
    </header>
  );
}