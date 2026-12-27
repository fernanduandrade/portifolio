/** Bloqueia quem escreveu o comentário e apaga o que essa pessoa ainda tinha pendente. */
export default defineEventHandler(async (event) => {
  await requireOwner(event)

  const input = await readBody(event)
  const commentId = typeof input?.commentId === 'string' ? input.commentId : ''

  await db().begin(async (sql) => {
    const [author] = await sql<Member[]>`
      select member_iss as iss, member_sub as sub, member_name as name from comments where id::text = ${commentId}
    `
    if (!author) throw createError({ statusCode: 404, statusMessage: 'Comment not found' })
    if (isOwner(author)) throw createError({ statusCode: 422, statusMessage: 'Cannot block the owner' })

    await sql`
      insert into blocked_members (member_iss, member_sub, member_name)
      values (${author.iss}, ${author.sub}, ${author.name})
      on conflict do nothing
    `
    await sql`
      delete from comments
      where member_iss = ${author.iss} and member_sub = ${author.sub} and approved_at is null
    `
  })
  return moderationQueue(event)
})
