import { useEffect, useRef } from 'react';
import type { Contract, GameState, LogEntry } from '../engine/types';

function LogLine({ entry }: { entry: LogEntry }) {
  if (entry.kind === 'narrative') {
    return <p className="my-2 text-ctp-peach">{entry.text}</p>;
  }
  if (entry.kind === 'news') {
    return (
      <div className="my-2 border-l-2 border-ctp-teal pl-3 text-ctp-subtext0">
        {entry.text}
      </div>
    );
  }
  const icon = entry.kind === 'success' ? '✓' : entry.kind === 'failure' ? '✗' : '▪';
  const iconColor =
    entry.kind === 'success'
      ? 'text-ctp-green'
      : entry.kind === 'failure'
        ? 'text-ctp-red'
        : 'text-ctp-overlay0';
  return (
    <div className="flex items-baseline gap-2 py-0.5">
      <span className={iconColor}>{icon}</span>
      <span className="text-ctp-subtext0">{entry.text}</span>
      <span className="ml-auto shrink-0 text-ctp-overlay0">{entry.time}</span>
    </div>
  );
}

function OfferBlock({
  contract,
  onAccept,
  onDecline,
}: {
  contract: Contract;
  onAccept: () => void;
  onDecline: () => void;
}) {
  return (
    <div className="my-3 border-l-2 border-ctp-mauve bg-ctp-surface0 px-4 py-3">
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-bold text-ctp-text">{contract.title}</span>
        <span className="shrink-0 text-ctp-green">${contract.reward}</span>
      </div>
      <p className="mt-1 text-ctp-subtext0">{contract.description}</p>
      <div className="mt-1 text-ctp-overlay0">
        rep {contract.reputation >= 0 ? '+' : ''}
        {contract.reputation} · trust {contract.trustImpact >= 0 ? '+' : ''}
        {contract.trustImpact}%
      </div>
      <div className="mt-2 flex gap-2">
        <button
          onClick={onAccept}
          className="border border-ctp-surface2 px-3 py-1 text-ctp-lavender hover:bg-ctp-surface1"
        >
          accept
        </button>
        <button
          onClick={onDecline}
          className="border border-ctp-surface2 px-3 py-1 text-ctp-overlay0 hover:border-ctp-red hover:text-ctp-red"
        >
          decline
        </button>
      </div>
    </div>
  );
}

export function Transcript({
  state,
  onAccept,
  onDecline,
}: {
  state: GameState;
  onAccept: (contractId: string) => void;
  onDecline: (contractId: string) => void;
}) {
  const bottomRef = useRef<HTMLDivElement>(null);
  // log.length stops changing at the 200-entry cap, so key off the last id.
  const lastId = state.log.length > 0 ? state.log[state.log.length - 1].id : 0;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' });
  }, [lastId, state.availableContracts.length]);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
      {state.log.map((entry) => (
        <LogLine key={entry.id} entry={entry} />
      ))}
      <div className="mt-4 border-t border-ctp-surface0 pt-2 text-xs tracking-widest text-ctp-overlay0 uppercase">
        Contract offers
      </div>
      {state.availableContracts.length === 0 ? (
        <p className="py-2 text-ctp-overlay0">No offers. New contracts arrive periodically.</p>
      ) : (
        state.availableContracts.map((contract) => (
          <OfferBlock
            key={contract.id}
            contract={contract}
            onAccept={() => onAccept(contract.id)}
            onDecline={() => onDecline(contract.id)}
          />
        ))
      )}
      <div ref={bottomRef} />
    </div>
  );
}