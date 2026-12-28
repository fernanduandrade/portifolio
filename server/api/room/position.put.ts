export default defineEventHandler(async (event) => {
  const member = await requireMember(event)

  const { x, y } = (await readBody(event)) ?? {}
  if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || x > 100 || y < 0 || y > 30_000) {
    throw createError({ statusCode: 422, statusMessage: 'Invalid position' })
  }

  await db()`
    update room_members set position_x = ${x}, position_y = ${y}, seen_at = now()
    where member_iss = ${member.iss} and member_sub = ${member.sub}
  `
  return roomState(member)
})
