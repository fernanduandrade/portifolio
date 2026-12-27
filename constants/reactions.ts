export const REACTIONS = [
  { key: 'heart', emoji: '❤️' },
  { key: 'clap', emoji: '👏' },
  { key: 'fire', emoji: '🔥' },
  { key: 'idea', emoji: '💡' },
] as const

export type ReactionKey = (typeof REACTIONS)[number]['key']

export type ReactionSummary = {
  counts: Partial<Record<ReactionKey, number>>
  mine: ReactionKey[]
}
