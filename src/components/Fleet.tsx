import { getTier } from '../engine/tiers';
import type { ActiveTask, Agent, GameState } from '../engine/types';

const STATUS_STYLES: Record<Agent['status'], string> = {
  idle: 'text-[var(--term-dim)]',
  working: 'text-[var(--term-green)]',
  error: 'text-[var(--term-red)]',
};

function ProgressBar({ value }: { value: number }) {
  const filled = Math.round(value * 20);
  return (
    <span className="tracking-tighter">
      [{'█'.repeat(filled)}{'░'.repeat(20 - filled)}] {Math.round(value * 100)}%
    </span>
  );
}

function TaskRow({ task, idleAgents, onAssign }: { task: ActiveTask; idleAgents: Agent[]; onAssign: (agentId: string) => void }) {
  const assigned = task.agentId !== null;
  return (
    <div className="border border-[var(--term-border)] p-2">
      <div className="flex items-center justify-between gap-2">
        <span className="truncate">{task.contractId.title}</span>
        <span className="shrink-0 text-[var(--term-amber)]">${task.contractId.reward}</span>
      </div>
      {assigned ? (
        <div className="mt-1 text-[var(--term-green)]">
          <ProgressBar value={task.progress} />
        </div>
      ) : (
        <div className="mt-1 flex items-center gap-2">
          <span className="text-[var(--term-dim)]">unassigned —</span>
          {idleAgents.length === 0 ? (
            <span className="text-[var(--term-red)]">no idle agents</span>
          ) : (
            idleAgents.map((a) => (
              <button
                key={a.id}
                onClick={() => onAssign(a.id)}
                className="border border-[var(--term-border)] px-1 hover:bg-[var(--term-green)] hover:text-black"
              >
                {a.name}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export function Fleet({ state, onAssign }: { state: GameState; onAssign: (contractId: string, agentId: string) => void }) {
  const idleAgents = state.agents.filter((a) => a.status === 'idle');

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="border-b border-[var(--term-border)] px-3 py-2 text-xs tracking-widest text-[var(--term-dim)]">
        THE FLEET — {state.agents.length} agents · {state.activeTasks.length}/{state.maxConcurrentTasks} slots
      </div>
      <div className="flex-1 space-y-4 overflow-y-auto p-3">
        <section>
          <h2 className="mb-2 text-xs text-[var(--term-dim)]">ACTIVE TASKS</h2>
          {state.activeTasks.length === 0 ? (
            <p className="text-[var(--term-dim)]">No active tasks. Accept a contract from the right panel.</p>
          ) : (
            <div className="space-y-2">
              {state.activeTasks.map((task) => (
                <TaskRow
                  key={task.contractId.id}
                  task={task}
                  idleAgents={idleAgents}
                  onAssign={(agentId) => onAssign(task.contractId.id, agentId)}
                />
              ))}
            </div>
          )}
        </section>
        <section>
          <h2 className="mb-2 text-xs text-[var(--term-dim)]">AGENTS</h2>
          {state.agents.length === 0 ? (
            <p className="text-[var(--term-dim)]">No agents hired. Visit the HIRE tab.</p>
          ) : (
            <div className="space-y-1">
              {state.agents.map((agent) => (
                <div key={agent.id} className="flex items-center justify-between border border-[var(--term-border)] px-2 py-1">
                  <span>
                    {agent.name} <span className="text-[var(--term-dim)]">({getTier(agent.tierId).name})</span>
                  </span>
                  <span className={STATUS_STYLES[agent.status]}>
                    {agent.status === 'working' ? (
                      <ProgressBar value={state.activeTasks.find((t) => t.agentId === agent.id)?.progress ?? 0} />
                    ) : (
                      agent.status.toUpperCase()
                    )}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}