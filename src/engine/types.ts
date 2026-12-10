export type AgentStatus = 'idle' | 'working' | 'error';

export interface AgentTier {
  id: string;
  name: string;
  cost: number;
  speed: number; // progress units per second
  reliability: number; // 0.0 to 1.0
}

export interface Agent {
  id: string;
  name: string;
  tierId: string;
  speed: number;
  reliability: number;
  status: AgentStatus;
  taskId: string | null;
  errorUntil: number; // game-time seconds when agent recovers
}

export interface Contract {
  id: string;
  title: string;
  description: string;
  reward: number;
  reputation: number;
  work: number; // progress units required
  minPhase: number;
  trustImpact: number; // public trust delta on completion (can be negative)
}

export interface ActiveTask {
  contractId: Contract;
  agentId: string | null;
  progress: number; // 0..1
}

export type LogKind = 'system' | 'success' | 'failure' | 'narrative' | 'news';

export interface LogEntry {
  id: number;
  time: string;
  kind: LogKind;
  text: string;
}

export type Phase = 1 | 2 | 3;

export const SAVE_VERSION = 2;

export interface SaveFile {
  version: number;
  state: GameState;
  nextAgentNum: number;
  nextLogId: number;
  nextContractId: number;
  contractTimer: number;
}

export interface GameState {
  money: number;
  reputation: number;
  publicTrust: number; // 0..100, drops during phase 2+
  agents: Agent[];
  availableContracts: Contract[];
  activeTasks: ActiveTask[];
  maxConcurrentTasks: number;
  infraCost: number;
  tasksCompleted: number;
  tasksFailed: number;
  phase: Phase;
  time: number; // elapsed game seconds
  narrativeFlags: Record<string, boolean>;
  log: LogEntry[];
}