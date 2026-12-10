import { useState } from 'react';
import type { GameState } from '../engine/types';

const PHASE_NAMES: Record<GameState['phase'], string> = {
  1: 'Honeymoon',
  2: 'The Slop',
  3: 'Agentic Economy',
};

// Conversational directives are the narrative-action track (roadmap): they
// graduate from one-shot asks to schedules to full automation.
const DIRECTIVES = ["summarize today's news", 'schedule a news digest', "automate my wife's love"];

export function PromptBox({
  state,
  onAccept,
  onDecline,
}: {
  state: GameState;
  onAccept: (contractId: string) => void;
  onDecline: (contractId: string) => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = state.availableContracts.find((c) => c.id === selectedId) ?? null;

  return (
    <div className="shrink-0 border-t border-ctp-surface0">
      <div className="flex divide-x divide-ctp-surface0">
        <div className="w-2/5 space-y-1.5 p-3">
          <div className="mb-2 text-xs tracking-widest text-ctp-overlay0 uppercase">Directives</div>
          {DIRECTIVES.map((d) => (
            <button
              key={d}
              disabled
              className="flex w-full items-center justify-between border border-ctp-surface0 bg-ctp-crust px-3 py-1.5 text-left text-ctp-overlay0"
            >
              <span>{d}</span>
              <span className="text-[10px] tracking-widest uppercase">soon</span>
            </button>
          ))}
        </div>
        <div className="min-w-0 flex-1 p-3">
          <div className="mb-2 flex items-baseline justify-between text-xs tracking-widest text-ctp-overlay0 uppercase">
            <span>Contract offers</span>
            <span>
              slot {state.activeTasks.length}/{state.maxConcurrentTasks}
            </span>
          </div>
          {state.availableContracts.length === 0 ? (
            <p className="py-2 text-xs text-ctp-overlay0">Awaiting new contracts…</p>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-2">
                {state.availableContracts.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedId(c.id === selectedId ? null : c.id)}
                    className={`border px-3 py-2 text-left ${
                      c.id === selectedId
                        ? 'border-ctp-mauve bg-ctp-surface1'
                        : 'border-ctp-surface0 bg-ctp-surface0 hover:bg-ctp-surface1'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="truncate">{c.title}</span>
                      <span className="shrink-0 text-ctp-green">${c.reward}</span>
                    </div>
                    <div className="text-[10px] text-ctp-overlay0">
                      rep {c.reputation >= 0 ? '+' : ''}
                      {c.reputation} · trust {c.trustImpact >= 0 ? '+' : ''}
                      {c.trustImpact}%
                    </div>
                  </button>
                ))}
              </div>
              <div className="mt-2 flex gap-2">
                <button
                  disabled={!selected}
                  onClick={() => selected && onAccept(selected.id)}
                  className="border border-ctp-surface2 px-4 py-1 text-ctp-lavender hover:bg-ctp-surface1 disabled:opacity-30"
                >
                  accept
                </button>
                <button
                  disabled={!selected}
                  onClick={() => selected && onDecline(selected.id)}
                  className="border border-ctp-surface2 px-4 py-1 text-ctp-overlay0 hover:border-ctp-red hover:text-ctp-red disabled:opacity-30"
                >
                  decline
                </button>
              </div>
            </>
          )}
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-ctp-surface0 px-4 py-1.5 text-xs text-ctp-overlay0">
        <span>
          ········ {PHASE_NAMES[state.phase]} · phase {state.phase}/3
        </span>
        <span>
          ${Math.round(state.money).toLocaleString()} · rep {state.reputation}
          {state.phase >= 2 && <> · trust {Math.round(state.publicTrust)}%</>}
        </span>
      </div>
    </div>
  );
}