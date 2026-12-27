import type { Comment } from '~/constants/comments'

type CommentRow = {
  id: string
  member_iss: string
  member_sub: string
  member_name: string
  body: string
  created_at: Date
  approved_at: Date | null
}

/** Comentários aprovados do artigo, mais os pendentes de quem está lendo. */
export async function listComments(postId: string, member: Member | null): Promise<Comment[]> {
  const rows = await db()<CommentRow[]>`
    select id, member_iss, member_sub, member_name, body, created_at, approved_at
    from comments
    where post_id = ${postId}
      and (
        approved_at is not null
        or (member_iss = ${member?.iss ?? null} and member_sub = ${member?.sub ?? null})
      )
    order by created_at, id
  `
  const owner = isOwner(member)

  return rows.map((row) => ({
    id: row.id,
    name: row.member_name,
    body: row.body,
    createdAt: row.created_at.toISOString(),
    pending: !row.approved_at,
    canDelete: owner || (row.member_iss === member?.iss && row.member_sub === member?.sub),
  }))
}
