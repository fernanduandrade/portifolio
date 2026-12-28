export default defineEventHandler(async (event) => {
  const member = await requireMember(event)

  const deleted = await db()`
    delete from room_messages
    using room_members
    where room_messages.id::text = ${getRouterParam(event, 'id')!}
      and room_members.id = room_member_id
      and (${isOwner(member)}::boolean or (member_iss = ${member.iss} and member_sub = ${member.sub}))
  `
  if (!deleted.count) throw createError({ statusCode: 404, statusMessage: 'Message not found' })
  return roomState(member)
})
