import type { Contract, Phase } from './types';

interface ContractTemplate {
  title: string;
  description: string;
  reward: number;
  reputation: number;
  work: number;
  minPhase: Phase;
  trustImpact?: number;
}

const TEMPLATES: ContractTemplate[] = [
  // Phase 1 — The Honeymoon
  { title: 'Fix legacy Python script', description: 'Client reports IndentationError. Should be quick.', reward: 30, reputation: 1, work: 20, minPhase: 1 },
  { title: 'Write blog post', description: '500 words on "Why AI will help, not replace".', reward: 45, reputation: 1, work: 25, minPhase: 1 },
  { title: 'Data entry batch', description: 'Transcribe 200 receipts into a spreadsheet.', reward: 60, reputation: 1, work: 35, minPhase: 1 },
  { title: 'Unit test coverage', description: 'Add tests to an untested utils module.', reward: 80, reputation: 2, work: 45, minPhase: 1 },
  { title: 'Refactor auth module', description: 'Migrate session handling to JWT. Careful.', reward: 120, reputation: 3, work: 70, minPhase: 1 },
  // Phase 2 — The Slop
  { title: 'Generate 10,000 product reviews', description: 'Volume client. Quality is... flexible.', reward: 400, reputation: -2, work: 90, minPhase: 2, trustImpact: -6 },
  { title: 'Automated support replies', description: 'Answer tickets. All of them. Forever.', reward: 350, reputation: 1, work: 80, minPhase: 2, trustImpact: -3 },
  { title: 'SEO content farm', description: '400 articles. No one will read them.', reward: 300, reputation: -1, work: 75, minPhase: 2, trustImpact: -4 },
  { title: 'Deepfake testimonial reel', description: 'Legal says it is "fine". Legal is wrong.', reward: 600, reputation: -4, work: 110, minPhase: 2, trustImpact: -8 },
  // Phase 3 — The Agentic Economy
  { title: 'Agent-to-agent trade negotiation', description: 'Your agent negotiates with theirs. You just watch.', reward: 900, reputation: 5, work: 120, minPhase: 3 },
  { title: 'Supply chain optimization', description: 'Rewire global logistics. Humans optional.', reward: 1200, reputation: 6, work: 150, minPhase: 3 },
  { title: 'Autonomous fund rebalancing', description: 'Trade other agents\u2019 compute futures.', reward: 1500, reputation: 4, work: 160, minPhase: 3 },
];

let nextId = 1;

export function getContractCounter(): number {
  return nextId;
}

export function setContractCounter(n: number) {
  nextId = n;
}

export function generateContract(phase: Phase): Contract {
  const pool = TEMPLATES.filter((t) => t.minPhase <= phase);
  const template = pool[Math.floor(Math.random() * pool.length)];
  const jitter = 0.85 + Math.random() * 0.3;
  return {
    id: `c${nextId++}`,
    title: template.title,
    description: template.description,
    reward: Math.round(template.reward * jitter),
    reputation: template.reputation,
    work: Math.round(template.work * jitter),
    minPhase: template.minPhase,
    trustImpact: template.trustImpact ?? 0,
  };
}

export function initialContracts(phase: Phase): Contract[] {
  return [generateContract(phase), generateContract(phase), generateContract(phase)];
}