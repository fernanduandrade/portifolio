export default defineEventHandler(async (event) => {
  const session = await useMemberSession(event)
  await session.clear()
  return sendNoContent(event)
})
