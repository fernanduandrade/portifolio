/** Devolve a pessoa ao próprio lugar na mesa. */
export default defineEventHandler(async (event) => {
  const member = await requireMember(event)

  await db()`
    update room_members set position_x = null, position_y = null, seen_at = now()
    where member_iss = ${member.iss} and member_sub = ${member.sub}
  `
  return roomState(member)
})
