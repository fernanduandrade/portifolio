/** Apaga o pensamento de outra pessoa, para moderação. */
export default defineEventHandler(async (event) => {
  await requireOwner(event)

  await db()`update room_members set thought = null where id::text = ${getRouterParam(event, 'id')!}`
  return roomState(await currentMember(event))
})
