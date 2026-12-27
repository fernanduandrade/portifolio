import type { H3Event } from 'h3'
import { REACTIONS, type ReactionKey, type ReactionSummary } from '~/constants/reactions'

export async function reactionSummary(postId: string, member: Member | null): Promise<ReactionSummary> {
  const rows = await db()<{ reaction: ReactionKey; total: number; mine: boolean }[]>`
    select
      reaction,
      count(*)::int as total,
      coalesce(bool_or(member_iss = ${member?.iss ?? null} and member_sub = ${member?.sub ?? null}), false) as mine
    from reactions
    where post_id = ${postId}
    group by reaction
  `

  return {
    counts: Object.fromEntries(rows.map((row) => [row.reaction, row.total])),
    mine: rows.filter((row) => row.mine).map((row) => row.reaction),
  }
}

export function requireReaction(event: H3Event) {
  const reaction = REACTIONS.find(({ key }) => key === getRouterParam(event, 'reaction'))
  if (!reaction) throw createError({ statusCode: 404, statusMessage: 'Reaction not found' })
  return reaction.key
}
