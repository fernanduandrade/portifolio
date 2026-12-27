export default defineEventHandler(async (event) => {
  const member = await requireMember(event)
  const reaction = requireReaction(event)
  const postId = await requirePost(event)

  await db()`
    delete from reactions
    where post_id = ${postId}
      and member_iss = ${member.iss}
      and member_sub = ${member.sub}
      and reaction = ${reaction}
  `
  return reactionSummary(postId, member)
})
