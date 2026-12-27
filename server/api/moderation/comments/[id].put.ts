export default defineEventHandler(async (event) => {
  await requireOwner(event)

  await db()`
    update comments set approved_at = now()
    where id::text = ${getRouterParam(event, 'id')!} and approved_at is null
  `
  return moderationQueue(event)
})
