import { generateContract, getContractCounter, initialContracts, setContractCounter } from './contracts';
import { AGENT_TIERS } from './tiers';
import { SAVE_VERSION } from './types';
import type { Agent, GameState, LogEntry, LogKind, SaveFile } from './types';

const MAX_LOG = 200;
const CONTRACT_REFRESH_SECONDS = 20;
const ERROR_RECOVERY_SECONDS = 8;

let nextAgentNum = 1;
let nextLogId = 1;

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export class GameEngine {
  private state: GameState;
  private listeners = new Set<() => void>();
  private contractTimer = 0;

  constructor() {
    this.state = this.freshState();
    nextAgentNum = 1;
    nextLogId = 1;
    this.contractTimer = 0;
    this.log('system', 'ORCHESTRATOR OS v0.1 — boot sequence complete.');
    this.log('narrative', 'Welcome, Orchestrator. AI productivity is up 340% this quarter. Clients are eager.');
    this.log('system', 'Hire an agent, accept a contract, and get to work.');
  }

  private freshState(): GameState {
    return {
      money: 100,
      reputation: 0,
      publicTrust: 100,
      agents: [],
      availableContracts: initialContracts(1),
      activeTasks: [],
      maxConcurrentTasks: 2,
      infraCost: 200,
      tasksCompleted: 0,
      tasksFailed: 0,
      phase: 1,
      time: 0,
      narrativeFlags: {},
      log: [],
    };
  }

  reset() {
    this.state = this.freshState();
    nextAgentNum = 1;
    nextLogId = 1;
    this.contractTimer = 0;
    this.log('system', 'ORCHESTRATOR OS v0.1 — system reset.');
    this.emit();
  }

  serialize(): string {
    const save: SaveFile = {
      version: SAVE_VERSION,
      state: this.state,
      nextAgentNum,
      nextLogId,
      nextContractId: getContractCounter(),
      contractTimer: this.contractTimer,
    };
    return JSON.stringify(save);
  }

  static deserialize(json: string): GameEngine | null {
    let save: SaveFile;
    try {
      save = JSON.parse(json) as SaveFile;
    } catch {
      return null;
    }
    if (save.version !== SAVE_VERSION || !save.state || typeof save.state.money !== 'number') {
      return null;
    }
    const engine = new GameEngine();
    engine.state = save.state;
    nextAgentNum = save.nextAgentNum;
    nextLogId = save.nextLogId;
    setContractCounter(save.nextContractId);
    engine.contractTimer = save.contractTimer;
    return engine;
  }

  getState(): GameState {
    return this.state;
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit() {
    for (const listener of this.listeners) listener();
  }

  log(kind: LogKind, text: string) {
    const entry: LogEntry = { id: nextLogId++, time: formatTime(this.state.time), kind, text };
    this.state.log = [...this.state.log.slice(-(MAX_LOG - 1)), entry];
  }

  // ---- Commands ----

  hireAgent(tierId: string): boolean {
    const tier = AGENT_TIERS.find((t) => t.id === tierId);
    if (!tier || this.state.money < tier.cost) return false;
    this.state.money -= tier.cost;
    const agent: Agent = {
      id: `a${nextAgentNum}`,
      name: `Agent-${String(nextAgentNum).padStart(2, '0')}`,
      tierId: tier.id,
      speed: tier.speed,
      reliability: tier.reliability,
      status: 'idle',
      taskId: null,
      errorUntil: 0,
    };
    nextAgentNum++;
    this.state.agents = [...this.state.agents, agent];
    this.log('system', `${agent.name} (${tier.name}) hired for $${tier.cost}.`);
    this.emit();
    return true;
  }

  acceptContract(contractId: string): boolean {
    const contract = this.state.availableContracts.find((c) => c.id === contractId);
    if (!contract) return false;
    if (this.state.activeTasks.length >= this.state.maxConcurrentTasks) {
      this.log('failure', `Cannot accept "${contract.title}" — all ${this.state.maxConcurrentTasks} task slots are busy.`);
      this.emit();
      return false;
    }
    this.state.availableContracts = this.state.availableContracts.filter((c) => c.id !== contractId);
    this.state.activeTasks = [...this.state.activeTasks, { contractId: contract, agentId: null, progress: 0 }];
    this.log('system', `Contract accepted: "${contract.title}" ($${contract.reward}). Assign an agent.`);
    this.emit();
    return true;
  }

  assignAgent(contractId: string, agentId: string): boolean {
    const task = this.state.activeTasks.find((t) => t.contractId.id === contractId);
    if (!task) return false;
    if (task.agentId !== null) return false;
    const agent = this.state.agents.find((a) => a.id === agentId);
    if (!agent || agent.status !== 'idle') return false;
    agent.status = 'working';
    agent.taskId = task.contractId.id;
    this.state.activeTasks = this.state.activeTasks.map((t) =>
      t.contractId.id === task.contractId.id ? { ...t, agentId } : t,
    );
    this.log('system', `${agent.name} assigned to "${task.contractId.title}".`);
    this.emit();
    return true;
  }

  declineContract(contractId: string): boolean {
    const contract = this.state.availableContracts.find((c) => c.id === contractId);
    if (!contract) return false;
    this.state.availableContracts = this.state.availableContracts.filter((c) => c.id !== contractId);
    this.log('system', `Contract declined: "${contract.title}".`);
    this.emit();
    return true;
  }

  buyInfrastructure(): boolean {
    if (this.state.money < this.state.infraCost) return false;
    this.state.money -= this.state.infraCost;
    this.state.maxConcurrentTasks += 1;
    this.state.infraCost = Math.round(this.state.infraCost * 2);
    this.log('system', `Infrastructure expanded. Max concurrent tasks: ${this.state.maxConcurrentTasks}.`);
    this.emit();
    return true;
  }

  // ---- Simulation ----

  tick(dt: number) {
    this.state.time += dt;

    // Recover errored agents.
    for (const agent of this.state.agents) {
      if (agent.status === 'error' && this.state.time >= agent.errorUntil) {
        agent.status = 'idle';
        agent.taskId = null;
        this.log('system', `${agent.name} recovered from context overflow.`);
      }
    }

    // Advance active tasks.
    const completed: string[] = [];
    for (const task of this.state.activeTasks) {
      const agent = this.state.agents.find((a) => a.id === task.agentId);
      if (!agent || agent.status !== 'working') continue;
      task.progress += (agent.speed * dt) / task.contractId.work;
      if (task.progress >= 1) completed.push(task.contractId.id);
    }

    for (const contractId of completed) {
      this.resolveTask(contractId);
    }

    // Refresh contract offers.
    this.contractTimer += dt;
    if (this.contractTimer >= CONTRACT_REFRESH_SECONDS) {
      this.contractTimer = 0;
      if (this.state.availableContracts.length < 5) {
        const contract = generateContract(this.state.phase);
        this.state.availableContracts = [...this.state.availableContracts, contract];
        this.log('system', `New contract offer: "${contract.title}" ($${contract.reward}).`);
      }
    }

    this.checkPhaseTransition();
    this.checkWealthNarrative();
    this.emit();
  }

  private resolveTask(contractId: string) {
    const task = this.state.activeTasks.find((t) => t.contractId.id === contractId);
    if (!task) return;
    const agent = this.state.agents.find((a) => a.id === task.agentId);
    this.state.activeTasks = this.state.activeTasks.filter((t) => t.contractId.id !== contractId);

    const success = Math.random() < (agent?.reliability ?? 0.5);
    if (success && agent) {
      this.state.money += task.contractId.reward;
      this.state.reputation = Math.max(0, this.state.reputation + task.contractId.reputation);
      this.state.publicTrust = Math.max(0, Math.min(100, this.state.publicTrust + task.contractId.trustImpact));
      this.state.tasksCompleted++;
      agent.status = 'idle';
      agent.taskId = null;
      this.log('success', `${agent.name} completed "${task.contractId.title}". +$${task.contractId.reward}.`);
      if (task.contractId.trustImpact < 0) {
        this.log('narrative', `Public trust dips to ${Math.round(this.state.publicTrust)}%. Nobody noticed. Probably.`);
      }
    } else if (agent) {
      const penalty = Math.round(task.contractId.reward * 0.25);
      this.state.money = Math.max(0, this.state.money - penalty);
      this.state.tasksFailed++;
      agent.status = 'error';
      agent.taskId = null;
      agent.errorUntil = this.state.time + ERROR_RECOVERY_SECONDS;
      this.log('failure', `${agent.name} hallucinated on "${task.contractId.title}". Bug fixes cost $${penalty}.`);
    }
  }

  private checkPhaseTransition() {
    const { tasksCompleted, money, phase } = this.state;
    if (phase === 1 && (tasksCompleted >= 8 || money >= 1500)) {
      this.state.phase = 2;
      this.log('narrative', '=== PHASE 2: THE SLOP ===');
      this.log('narrative', 'Volume contracts flood in. Sentiment analysis shows unease. Public Trust meter engaged.');
      this.log('news', 'NEWS: "AI-generated content now majority of web uploads, study finds."');
    } else if (phase === 2 && (tasksCompleted >= 25 || money >= 10000)) {
      this.state.phase = 3;
      this.log('narrative', '=== PHASE 3: THE AGENTIC ECONOMY ===');
      this.log('narrative', 'Your agents are negotiating with other agents. You are no longer the fastest decision-maker in the loop.');
      this.log('news', 'NEWS: "AI agents sign first autonomous trade deal. Human observers baffled."');
    }
  }

  // ---- Narrative hooks (roadmap step 5) ----

  checkWealthNarrative() {
    if (this.state.money > 1000 && !this.state.narrativeFlags['rich']) {
      this.state.narrativeFlags['rich'] = true;
      this.log('narrative', 'You are rich. The question is: rich compared to what?');
    }
  }
}