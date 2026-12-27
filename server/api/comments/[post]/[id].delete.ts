export default defineEventHandler(async (event) => {
  const member = await requireMember(event)
  const postId = getRouterParam(event, 'post')!
  const id = getRouterParam(event, 'id')!

  const deleted = await db()`
    delete from comments
    where id::text = ${id}
      and post_id = ${postId}
      and (${isOwner(member)}::boolean or (member_iss = ${member.iss} and member_sub = ${member.sub}))
  `
  if (!deleted.count) throw createError({ statusCode: 404, statusMessage: 'Comment not found' })
  return listComments(postId, member)
})
