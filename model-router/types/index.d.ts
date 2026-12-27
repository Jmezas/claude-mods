export type Tier = 'simple' | 'medium' | 'complex' | 'extreme'

export type Usage = { context?: number; fiveHour?: number; sevenDay?: number }

export type Decision = {
  tier: Tier
  model: string
  effort: string
  reason: 'classified' | 'forced' | 'fallback'
  at: number
}

declare module 'claude-code' {
  interface PluginState {
    'model-router': { last: Decision | null; log: (Decision & { prompt: string })[]; usage: Usage | null }
  }
}
