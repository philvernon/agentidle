import { useState } from 'react';

export function CommandBar({ onSubmit }: { onSubmit: (input: string) => void }) {
  const [value, setValue] = useState('');

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!value.trim()) return;
        onSubmit(value);
        setValue('');
      }}
      className="flex items-center gap-2 border-t border-[var(--term-border)] px-3 py-2"
    >
      <span className="text-[var(--term-green)]">orchestrator&gt;</span>
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="/help"
        spellCheck={false}
        autoComplete="off"
        className="flex-1 bg-transparent text-[var(--term-green)] outline-none placeholder:text-[var(--term-dim)]"
      />
    </form>
  );
}