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

  const [{ recent }] = await db()<{ recent: number }[]>`
    select count(*)::int as recent
    from comments
    where member_iss = ${member.iss}
      and member_sub = ${member.sub}
      and created_at > now() - interval '10 minutes'
  `
  if (recent >= LIMIT) throw createError({ statusCode: 429, statusMessage: 'Too many comments' })

  await db()`
    insert into comments (post_id, member_iss, member_sub, member_name, body)
    values (${postId}, ${member.iss}, ${member.sub}, ${member.name}, ${body})
  `
  setResponseStatus(event, 201)
  return listComments(postId, member)
})
