export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'private, no-store')
  return reactionSummary(getRouterParam(event, 'post')!, await currentMember(event))
})
