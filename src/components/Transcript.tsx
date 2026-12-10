import { useEffect, useRef } from 'react';
import type { GameState, LogEntry } from '../engine/types';

function LogLine({ entry }: { entry: LogEntry }) {
  if (entry.kind === 'narrative') {
    return <p className="my-3 leading-relaxed text-ctp-text">{entry.text}</p>;
  }
  if (entry.kind === 'news') {
    return (
      <p className="my-2 border-l-2 border-ctp-surface2 pl-3 leading-relaxed text-ctp-subtext0">
        {entry.text}
      </p>
    );
  }
  const tint =
    entry.kind === 'success'
      ? 'text-ctp-green/70'
      : entry.kind === 'failure'
        ? 'text-ctp-red/70'
        : 'text-ctp-overlay0';
  return (
    <div className={`flex items-baseline gap-2 py-px text-xs ${tint}`}>
      <span className="shrink-0 text-ctp-surface2">{entry.time}</span>
      <span>{entry.text}</span>
    </div>
  );
}

export function Transcript({ state }: { state: GameState }) {
  const bottomRef = useRef<HTMLDivElement>(null);
  // log.length stops changing at the 200-entry cap, so key off the last id.
  const lastId = state.log.length > 0 ? state.log[state.log.length - 1].id : 0;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' });
  }, [lastId]);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-8 py-6">
      <div className="mx-auto max-w-2xl">
        {state.log.map((entry) => (
          <LogLine key={entry.id} entry={entry} />
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}