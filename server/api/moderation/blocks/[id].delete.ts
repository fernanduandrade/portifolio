export default defineEventHandler(async (event) => {
  await requireOwner(event)

  await db()`delete from blocked_members where id::text = ${getRouterParam(event, 'id')!}`
  return moderationQueue(event)
})
