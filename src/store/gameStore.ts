import { create } from 'zustand';
import { GameEngine } from '../engine/GameEngine';
import type { GameState } from '../engine/types';

const SAVE_KEY = 'agentidle:save';

function loadEngine(): GameEngine {
  const raw = localStorage.getItem(SAVE_KEY);
  if (raw) {
    const restored = GameEngine.deserialize(raw);
    if (restored) return restored;
  }
  return new GameEngine();
}

const engine = loadEngine();

// The engine mutates one state object in place; publish fresh references at
// every level components read, so Zustand selectors see a change and React
// re-renders (and future memoization on nested objects stays correct).
const sync = () => {
  const s = engine.getState();
  useGameStore.setState({
    state: {
      ...s,
      agents: s.agents.map((a) => ({ ...a })),
      activeTasks: s.activeTasks.map((t) => ({ ...t })),
    },
  });
};

interface GameStore {
  state: GameState;
  saveGame: () => void;
  resetGame: () => void;
  hireAgent: (tierId: string) => boolean;
  acceptContract: (contractId: string) => void;
  declineContract: (contractId: string) => void;
  assignAgent: (contractId: string, agentId: string) => void;
  buyInfrastructure: () => void;
  runCommand: (input: string) => void;
}

export const useGameStore = create<GameStore>((_set, get) => ({
  state: engine.getState(),

  saveGame: () => {
    localStorage.setItem(SAVE_KEY, engine.serialize());
  },

  resetGame: () => {
    engine.reset();
    localStorage.removeItem(SAVE_KEY);
    sync();
  },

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
      case '/save':
        store.saveGame();
        engine.log('system', 'Game saved.');
        break;
      case '/reset':
        store.resetGame();
        return;
      case '/help':
        engine.log('system', 'Commands: /hire <tier> /accept <id> /decline <id> /infra /status /save /reset');
        break;
      default:
        engine.log('failure', `Unknown command: ${cmd}. Try /help`);
    }
    sync();
  },
}));

const TICK_MS = 100;
const SAVE_INTERVAL_MS = 5000;

setInterval(() => {
  engine.tick(TICK_MS / 1000);
  sync();
}, TICK_MS);

setInterval(() => {
  localStorage.setItem(SAVE_KEY, engine.serialize());
}, SAVE_INTERVAL_MS);

window.addEventListener('beforeunload', () => {
  localStorage.setItem(SAVE_KEY, engine.serialize());
});