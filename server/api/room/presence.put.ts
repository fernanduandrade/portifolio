/** Marca a pessoa como online. Também cria o avatar de quem já tinha entrado antes de a sala existir. */
export default defineEventHandler(async (event) => {
  const member = await requireMember(event)
  if (await isBlocked(member)) throw createError({ statusCode: 403, statusMessage: 'Member blocked' })

  await db()`
    insert into room_members (member_iss, member_sub, member_name, seen_at)
    values (${member.iss}, ${member.sub}, ${member.name}, now())
    on conflict (member_iss, member_sub) do update set seen_at = excluded.seen_at
  `
  return roomState(member)
})
