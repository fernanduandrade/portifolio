/** Bloqueia quem escreveu o comentário ou ocupa o lugar na sala, e apaga os pendentes, as mensagens e o pensamento da pessoa. */
export default defineEventHandler(async (event) => {
  await requireOwner(event)

  const input = await readBody(event)
  const commentId = typeof input?.commentId === 'string' ? input.commentId : ''
  const personId = typeof input?.personId === 'string' ? input.personId : ''

  await db().begin(async (sql) => {
    const [author] = await sql<Member[]>`
      select member_iss as iss, member_sub as sub, member_name as name from comments where id::text = ${commentId}
      union all
      select member_iss, member_sub, member_name from room_members where id::text = ${personId}
    `
    if (!author) throw createError({ statusCode: 404, statusMessage: 'Member not found' })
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
    await sql`
      delete from room_messages
      using room_members
      where room_members.id = room_member_id
        and member_iss = ${author.iss}
        and member_sub = ${author.sub}
    `
    await sql`
      update room_members set thought = null where member_iss = ${author.iss} and member_sub = ${author.sub}
    `
  })
  return moderationQueue(event)
})
