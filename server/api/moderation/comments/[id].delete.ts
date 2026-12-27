export default defineEventHandler(async (event) => {
  await requireOwner(event)

  await db()`delete from comments where id::text = ${getRouterParam(event, 'id')!} and approved_at is null`
  return moderationQueue(event)
})
