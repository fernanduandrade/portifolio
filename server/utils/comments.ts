import type { Comment } from '~/constants/comments'

type CommentRow = {
  id: string
  member_iss: string
  member_sub: string
  member_name: string
  body: string
  created_at: Date
}

export async function listComments(postId: string, member: Member | null): Promise<Comment[]> {
  const rows = await db()<CommentRow[]>`
    select id, member_iss, member_sub, member_name, body, created_at
    from comments
    where post_id = ${postId}
    order by created_at, id
  `
  const owner = isOwner(member)

  return rows.map((row) => ({
    id: row.id,
    name: row.member_name,
    body: row.body,
    createdAt: row.created_at.toISOString(),
    canDelete: owner || (row.member_iss === member?.iss && row.member_sub === member?.sub),
  }))
}
