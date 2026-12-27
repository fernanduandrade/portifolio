export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'private, no-store')
  await requireOwner(event)
  return moderationQueue(event)
})
