/** Tira a pessoa da sala e apaga as mensagens dela. O registro fica, para o próximo login não a sentar de novo. */
export default defineEventHandler(async (event) => {
  const member = await requireMember(event)

  await db().begin(async (sql) => {
    const [person] = await sql<{ id: string }[]>`
      update room_members set left_at = now(), position_x = null, position_y = null, thought = null
      where member_iss = ${member.iss} and member_sub = ${member.sub}
      returning id
    `
    if (person) await sql`delete from room_messages where room_member_id = ${person.id}`
  })
  return roomState(member)
})
