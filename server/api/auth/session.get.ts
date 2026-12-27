export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'private, no-store')

  const member = await currentMember(event)
  return { member: member && { name: member.name, isOwner: isOwner(member) } }
})
