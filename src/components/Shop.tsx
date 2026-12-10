import { useState } from 'react';
import type { GameState } from '../engine/types';
import { AGENT_TIERS } from '../engine/tiers';

type Tab = 'hire' | 'contracts' | 'infra';

const TABS: { id: Tab; label: string }[] = [
  { id: 'hire', label: 'HIRE' },
  { id: 'contracts', label: 'CONTRACTS' },
  { id: 'infra', label: 'INFRA' },
];

export function Shop({
  state,
  onHire,
  onAccept,
  onDecline,
  onBuyInfra,
}: {
  state: GameState;
  onHire: (tierId: string) => void;
  onAccept: (contractId: string) => void;
  onDecline: (contractId: string) => void;
  onBuyInfra: () => void;
}) {
  const [tab, setTab] = useState<Tab>('hire');

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex border-b border-[var(--term-border)]">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 px-2 py-2 text-xs tracking-widest ${
              tab === t.id ? 'bg-[var(--term-green)] text-black' : 'text-[var(--term-dim)] hover:text-[var(--term-green)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto p-3">
        {tab === 'hire' &&
          AGENT_TIERS.map((tier) => (
            <button
              key={tier.id}
              disabled={state.money < tier.cost}
              onClick={() => onHire(tier.id)}
              className="w-full border border-[var(--term-border)] p-2 text-left hover:bg-[var(--term-panel)] disabled:opacity-40"
            >
              <div className="flex justify-between">
                <span>{tier.name}</span>
                <span className="text-[var(--term-amber)]">${tier.cost}</span>
              </div>
              <div className="text-[var(--term-dim)]">
                spd {tier.speed.toFixed(2)} · rel {(tier.reliability * 100).toFixed(0)}%
              </div>
            </button>
          ))}

        {tab === 'contracts' &&
          (state.availableContracts.length === 0 ? (
            <p className="text-[var(--term-dim)]">No offers. New contracts arrive periodically.</p>
          ) : (
            state.availableContracts.map((c) => (
              <div key={c.id} className="border border-[var(--term-border)] p-2">
                <div className="flex justify-between gap-2">
                  <span className="truncate">
                    <span className="text-[var(--term-dim)]">[{c.id}]</span> {c.title}
                  </span>
                  <span className="shrink-0 text-[var(--term-amber)]">${c.reward}</span>
                </div>
                <p className="text-[var(--term-dim)]">{c.description}</p>
                <div className="mt-1 flex items-center justify-between text-xs">
                  <span className="text-[var(--term-dim)]">
                    rep {c.reputation >= 0 ? `+${c.reputation}` : c.reputation}
                    {c.trustImpact < 0 && <span className="text-[var(--term-red)]"> · trust {c.trustImpact}</span>}
                  </span>
                  <span className="space-x-2">
                    <button onClick={() => onAccept(c.id)} className="border border-[var(--term-green)] px-2 hover:bg-[var(--term-green)] hover:text-black">
                      ACCEPT
                    </button>
                    <button onClick={() => onDecline(c.id)} className="border border-[var(--term-border)] px-2 text-[var(--term-dim)] hover:text-[var(--term-red)]">
                      DECLINE
                    </button>
                  </span>
                </div>
              </div>
            ))
          ))}

        {tab === 'infra' && (
          <button
            disabled={state.money < state.infraCost}
            onClick={onBuyInfra}
            className="w-full border border-[var(--term-border)] p-2 text-left hover:bg-[var(--term-panel)] disabled:opacity-40"
          >
            <div className="flex justify-between">
              <span>+1 task slot</span>
              <span className="text-[var(--term-amber)]">${state.infraCost}</span>
            </div>
            <div className="text-[var(--term-dim)]">current: {state.maxConcurrentTasks} concurrent tasks</div>
          </button>
        )}
      </div>
    </div>
  );
}