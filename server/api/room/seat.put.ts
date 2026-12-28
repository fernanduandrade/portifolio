export default defineEventHandler(async (event) => {
  const member = await requireMember(event)

  await db()`
    update room_members set left_at = null where member_iss = ${member.iss} and member_sub = ${member.sub}
  `
  return roomState(member)
})
