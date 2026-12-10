import { create } from 'zustand';
import { GameEngine } from '../engine/GameEngine';
import type { GameState } from '../engine/types';

const engine = new GameEngine();

// The engine mutates one state object in place; publish a fresh top-level
// reference so Zustand selectors see a change and React re-renders.
const sync = () => useGameStore.setState({ state: { ...engine.getState() } });

interface GameStore {
  state: GameState;
  hireAgent: (tierId: string) => boolean;
  acceptContract: (contractId: string) => void;
  declineContract: (contractId: string) => void;
  assignAgent: (contractId: string, agentId: string) => void;
  buyInfrastructure: () => void;
  runCommand: (input: string) => void;
}

export const useGameStore = create<GameStore>((_set, get) => ({
  state: engine.getState(),

  hireAgent: (tierId) => {
    const ok = engine.hireAgent(tierId);
    sync();
    return ok;
  },

  acceptContract: (contractId) => {
    engine.acceptContract(contractId);
    sync();
  },

  declineContract: (contractId) => {
    engine.declineContract(contractId);
    sync();
  },

  assignAgent: (contractId, agentId) => {
    engine.assignAgent(contractId, agentId);
    sync();
  },

  buyInfrastructure: () => {
    engine.buyInfrastructure();
    sync();
  },

  runCommand: (input) => {
    const [cmd, ...args] = input.trim().split(/\s+/);
    const store = get();
    switch (cmd) {
      case '/hire':
        if (!store.hireAgent(args[0])) {
          engine.log('failure', `Hire failed. Usage: /hire <${['nano', 'mid', 'pro', 'agi'].join('|')}>`);
        }
        break;
      case '/accept':
        store.acceptContract(args[0]);
        break;
      case '/decline':
        store.declineContract(args[0]);
        break;
      case '/infra':
        store.buyInfrastructure();
        break;
      case '/status': {
        const s = engine.getState();
        engine.log('system', `Money: $${Math.floor(s.money)} | Rep: ${s.reputation} | Trust: ${Math.round(s.publicTrust)}% | Agents: ${s.agents.length} | Phase: ${s.phase}`);
        break;
      }
      case '/help':
        engine.log('system', 'Commands: /hire <tier> /accept <id> /decline <id> /infra /status');
        break;
      default:
        engine.log('failure', `Unknown command: ${cmd}. Try /help`);
    }
    sync();
  },
}));

const TICK_MS = 100;
setInterval(() => {
  engine.tick(TICK_MS / 1000);
  sync();
}, TICK_MS);