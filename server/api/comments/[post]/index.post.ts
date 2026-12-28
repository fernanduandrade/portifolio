import { COMMENT_MAX_LENGTH } from '~/constants/comments'

const LIMIT = 5

export default defineEventHandler(async (event) => {
  const member = await requireMember(event)
  const postId = await requirePost(event)

  const input = await readBody(event)
  const body = typeof input?.body === 'string' ? input.body.trim() : ''
  if (!body || body.length > COMMENT_MAX_LENGTH) {
    throw createError({ statusCode: 422, statusMessage: 'Invalid comment' })
  }

  const [{ blocked, recent }] = await db()<{ blocked: boolean; recent: number }[]>`
    select
      exists (
        select 1 from blocked_members where member_iss = ${member.iss} and member_sub = ${member.sub}
      ) as blocked,
      (
        select count(*)::int
        from comments
        where member_iss = ${member.iss}
          and member_sub = ${member.sub}
          and created_at > now() - interval '10 minutes'
      ) as recent
  `
  if (blocked) throw createError({ statusCode: 403, statusMessage: 'Member blocked' })
  if (recent >= LIMIT) throw createError({ statusCode: 429, statusMessage: 'Too many comments' })

  const approvedAt = isOwner(member) ? new Date() : null
  await db()`
    insert into comments (post_id, member_iss, member_sub, member_name, body, approved_at)
    values (${postId}, ${member.iss}, ${member.sub}, ${member.name}, ${body}, ${approvedAt})
  `
  if (!approvedAt) {
    const excerpt = body.length > 300 ? `${body.slice(0, 300)}…` : body
    await notifyOwner(
      `💬 Comentário de ${member.name} em "${postId}" aguarda aprovação:\n${excerpt}\n${getRequestURL(event).origin}/pt/moderation`
    )
  }

  setResponseStatus(event, 201)
  return listComments(postId, member)
})
