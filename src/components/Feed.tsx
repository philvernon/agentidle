import { useEffect, useRef } from 'react';
import type { LogEntry } from '../engine/types';

const KIND_STYLES: Record<LogEntry['kind'], string> = {
  system: 'text-[var(--term-dim)]',
  success: 'text-[var(--term-green)]',
  failure: 'text-[var(--term-red)]',
  narrative: 'text-[var(--term-amber)]',
  news: 'text-[var(--term-cyan)]',
};

const KIND_PREFIX: Record<LogEntry['kind'], string> = {
  system: '»',
  success: '✓',
  failure: '✗',
  narrative: '◆',
  news: '📡',
};

export function Feed({ log }: { log: LogEntry[] }) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const lastId = log[log.length - 1]?.id;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lastId]);

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="border-b border-[var(--term-border)] px-3 py-2 text-xs tracking-widest text-[var(--term-dim)]">
        SYSTEM FEED
      </div>
      <div className="flex-1 overflow-y-auto p-3 leading-relaxed">
        {log.map((entry) => (
          <div key={entry.id} className={KIND_STYLES[entry.kind]}>
            <span className="opacity-50">[{entry.time}]</span>{' '}
            <span>{KIND_PREFIX[entry.kind]}</span> {entry.text}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}