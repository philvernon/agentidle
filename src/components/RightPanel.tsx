import { useState } from 'react';
import { AGENT_TIERS, getTier } from '../engine/tiers';
import type { ActiveTask, Agent, GameState } from '../engine/types';

const STATUS_STYLES: Record<Agent['status'], string> = {
  idle: 'text-ctp-overlay0',
  working: 'text-ctp-green',
  error: 'text-ctp-red',
};

function ProgressBar({ value }: { value: number }) {
  const filled = Math.round(value * 20);
  return (
    <span className="tracking-tighter text-ctp-green">
      [{'█'.repeat(filled)}
      {'░'.repeat(20 - filled)}] {Math.round(value * 100)}%
    </span>
  );
}

function TaskRow({
  task,
  idleAgents,
  onAssign,
}: {
  task: ActiveTask;
  idleAgents: Agent[];
  onAssign: (agentId: string) => void;
}) {
  const assigned = task.agentId !== null;
  return (
    <div className="border border-ctp-surface0 p-2">
      <div className="flex items-baseline justify-between gap-2">
        <span className="truncate">{task.contractId.title}</span>
        <span className="shrink-0 text-ctp-green">${task.contractId.reward}</span>
      </div>
      {assigned ? (
        <div className="mt-1">
          <ProgressBar value={task.progress} />
        </div>
      ) : (
        <div className="mt-1 flex flex-wrap items-center gap-1">
          <span className="text-ctp-overlay0">unassigned —</span>
          {idleAgents.length === 0 ? (
            <span className="text-ctp-red">no idle agents</span>
          ) : (
            idleAgents.map((a) => (
              <button
                key={a.id}
                onClick={() => onAssign(a.id)}
                className="border border-ctp-surface2 px-1 text-ctp-lavender hover:bg-ctp-surface1"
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

function FleetTab({
  state,
  onAssign,
}: {
  state: GameState;
  onAssign: (contractId: string, agentId: string) => void;
}) {
  const idleAgents = state.agents.filter((a) => a.status === 'idle');

  return (
    <div className="space-y-3">
      <div>
        <div className="mb-1 text-xs tracking-widest text-ctp-overlay0 uppercase">
          Active tasks — {state.activeTasks.length}/{state.maxConcurrentTasks} slots
        </div>
        {state.activeTasks.length === 0 ? (
          <p className="text-ctp-overlay0">No active tasks. Accept a contract offer.</p>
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
      </div>
      <div>
        <div className="mb-1 text-xs tracking-widest text-ctp-overlay0 uppercase">
          Agents — {state.agents.length}
        </div>
        {state.agents.length === 0 ? (
          <p className="text-ctp-overlay0">No agents. Hire one in the shop.</p>
        ) : (
          <div className="space-y-1">
            {state.agents.map((agent) => (
              <div key={agent.id} className="flex items-baseline justify-between gap-2">
                <span>
                  {agent.name}{' '}
                  <span className="text-ctp-overlay0">{getTier(agent.tierId).name}</span>
                </span>
                <span className={STATUS_STYLES[agent.status]}>{agent.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ShopTab({
  state,
  onHire,
  onBuyInfra,
}: {
  state: GameState;
  onHire: (tierId: string) => void;
  onBuyInfra: () => void;
}) {
  return (
    <div className="space-y-3">
      <div>
        <div className="mb-1 text-xs tracking-widest text-ctp-overlay0 uppercase">Hire agent</div>
        <div className="space-y-2">
          {AGENT_TIERS.map((tier) => (
            <button
              key={tier.id}
              disabled={state.money < tier.cost}
              onClick={() => onHire(tier.id)}
              className="w-full border border-ctp-surface0 p-2 text-left hover:bg-ctp-surface0 disabled:opacity-40"
            >
              <div className="flex justify-between">
                <span>{tier.name}</span>
                <span className="text-ctp-green">${tier.cost}</span>
              </div>
              <div className="text-ctp-overlay0">
                spd {tier.speed.toFixed(2)} · rel {(tier.reliability * 100).toFixed(0)}%
              </div>
            </button>
          ))}
        </div>
      </div>
      <div>
        <div className="mb-1 text-xs tracking-widest text-ctp-overlay0 uppercase">Infrastructure</div>
        <button
          disabled={state.money < state.infraCost}
          onClick={onBuyInfra}
          className="w-full border border-ctp-surface0 p-2 text-left hover:bg-ctp-surface0 disabled:opacity-40"
        >
          <div className="flex justify-between">
            <span>+1 task slot</span>
            <span className="text-ctp-green">${state.infraCost}</span>
          </div>
          <div className="text-ctp-overlay0">
            current capacity: {state.maxConcurrentTasks} concurrent tasks
          </div>
        </button>
      </div>
    </div>
  );
}

type Tab = 'fleet' | 'shop';

export function RightPanel({
  state,
  onHire,
  onAssign,
  onBuyInfra,
}: {
  state: GameState;
  onHire: (tierId: string) => void;
  onAssign: (contractId: string, agentId: string) => void;
  onBuyInfra: () => void;
}) {
  const [tab, setTab] = useState<Tab>('fleet');

  return (
    <aside className="flex w-80 shrink-0 flex-col border-l border-ctp-surface0 bg-ctp-mantle">
      <div className="flex border-b border-ctp-surface0">
        {(['fleet', 'shop'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 px-3 py-2 text-xs tracking-widest uppercase ${
              tab === t
                ? 'bg-ctp-surface0 text-ctp-lavender'
                : 'text-ctp-overlay0 hover:text-ctp-subtext0'
            }`}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {tab === 'fleet' ? (
          <FleetTab state={state} onAssign={onAssign} />
        ) : (
          <ShopTab state={state} onHire={onHire} onBuyInfra={onBuyInfra} />
        )}
      </div>
    </aside>
  );
}