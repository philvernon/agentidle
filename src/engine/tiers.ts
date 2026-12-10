import type { AgentTier } from './types';

export const AGENT_TIERS: AgentTier[] = [
  { id: 'nano', name: 'Llama-3-8B', cost: 50, speed: 0.35, reliability: 0.72 },
  { id: 'mid', name: 'Mistral-Medium', cost: 250, speed: 0.6, reliability: 0.85 },
  { id: 'pro', name: 'Claude-Sonnet', cost: 1200, speed: 1.1, reliability: 0.94 },
  { id: 'agi', name: 'AGI-Prime', cost: 6000, speed: 2.0, reliability: 0.99 },
];

export function getTier(tierId: string): AgentTier {
  const tier = AGENT_TIERS.find((t) => t.id === tierId);
  if (!tier) throw new Error(`Unknown tier: ${tierId}`);
  return tier;
}